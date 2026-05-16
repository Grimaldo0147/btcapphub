;; btcapphub-registry.clar
;; BTCAppHub On-chain App Registry - V1
;;
;; Functions:
;;   register-app  - anyone can register a new app (caller becomes builder)
;;   update-app    - builder-only: update name, category, website
;;   get-app       - read-only: fetch app data by slug
;;   verify-app    - owner-only: mark an app as verified
;;   set-featured  - owner-only: set or unset featured status

;; ===========================
;; Contract owner (deployer)
;; ===========================

(define-constant CONTRACT-OWNER tx-sender)

;; ===========================
;; Error codes
;; ===========================

(define-constant ERR-NOT-OWNER      (err u100))
(define-constant ERR-NOT-BUILDER    (err u101))
(define-constant ERR-APP-EXISTS     (err u102))
(define-constant ERR-APP-NOT-FOUND  (err u103))
(define-constant ERR-INVALID-INPUT  (err u104))

;; ===========================
;; Data storage
;; ===========================

;; Primary registry: keyed by slug
(define-map apps
  { slug: (string-ascii 100) }
  {
    name:       (string-ascii 100),
    category:   (string-ascii 50),
    website:    (string-ascii 200),
    builder:    principal,
    verified:   bool,
    featured:   bool,
    created-at: uint
  }
)

;; Total count of registered apps
(define-data-var app-count uint u0)

;; ===========================
;; Private helpers
;; ===========================

(define-private (is-owner)
  (is-eq tx-sender CONTRACT-OWNER)
)

;; ===========================
;; Public functions
;; ===========================

;; Register a new app.
;; The caller automatically becomes the builder/owner of this entry.
;; #[allow(unchecked_data)]
(define-public (register-app
    (slug     (string-ascii 100))
    (name     (string-ascii 100))
    (category (string-ascii 50))
    (website  (string-ascii 200))
  )
  (let
    (
      (safe-slug     (unwrap! (as-max-len? slug     u100) ERR-INVALID-INPUT))
      (safe-name     (unwrap! (as-max-len? name     u100) ERR-INVALID-INPUT))
      (safe-category (unwrap! (as-max-len? category u50)  ERR-INVALID-INPUT))
      (safe-website  (unwrap! (as-max-len? website  u200) ERR-INVALID-INPUT))
    )
    (asserts! (> (len safe-slug)    u0) ERR-INVALID-INPUT)
    (asserts! (> (len safe-name)    u0) ERR-INVALID-INPUT)
    (asserts! (> (len safe-website) u0) ERR-INVALID-INPUT)
    (asserts! (is-none (map-get? apps { slug: safe-slug })) ERR-APP-EXISTS)

    (map-set apps
      { slug: safe-slug }
      {
        name:       safe-name,
        category:   safe-category,
        website:    safe-website,
        builder:    tx-sender,
        verified:   false,
        featured:   false,
        created-at: block-height
      }
    )
    (var-set app-count (+ (var-get app-count) u1))
    (ok true)
  )
)

;; Update an existing app's metadata.
;; Only the original builder (the principal who registered it) may call this.
;; #[allow(unchecked_data)]
(define-public (update-app
    (slug     (string-ascii 100))
    (name     (string-ascii 100))
    (category (string-ascii 50))
    (website  (string-ascii 200))
  )
  (let
    (
      (safe-slug     (unwrap! (as-max-len? slug     u100) ERR-INVALID-INPUT))
      (safe-name     (unwrap! (as-max-len? name     u100) ERR-INVALID-INPUT))
      (safe-category (unwrap! (as-max-len? category u50)  ERR-INVALID-INPUT))
      (safe-website  (unwrap! (as-max-len? website  u200) ERR-INVALID-INPUT))
      (app           (unwrap! (map-get? apps { slug: safe-slug }) ERR-APP-NOT-FOUND))
    )
    (asserts! (is-eq tx-sender (get builder app)) ERR-NOT-BUILDER)
    (asserts! (> (len safe-name)    u0) ERR-INVALID-INPUT)
    (asserts! (> (len safe-website) u0) ERR-INVALID-INPUT)

    (map-set apps
      { slug: safe-slug }
      (merge app {
        name:     safe-name,
        category: safe-category,
        website:  safe-website
      })
    )
    (ok true)
  )
)

;; Mark an app as verified.
;; Owner only.
;; #[allow(unchecked_data)]
(define-public (verify-app (slug (string-ascii 100)))
  (let
    (
      (safe-slug (unwrap! (as-max-len? slug u100) ERR-INVALID-INPUT))
      (app       (unwrap! (map-get? apps { slug: safe-slug }) ERR-APP-NOT-FOUND))
    )
    (asserts! (is-owner) ERR-NOT-OWNER)

    (map-set apps
      { slug: safe-slug }
      (merge app { verified: true })
    )
    (ok true)
  )
)

;; Set or unset featured status for an app.
;; Owner only.
;; #[allow(unchecked_data)]
(define-public (set-featured (slug (string-ascii 100)) (featured bool))
  (let
    (
      (safe-slug (unwrap! (as-max-len? slug u100) ERR-INVALID-INPUT))
      (app       (unwrap! (map-get? apps { slug: safe-slug }) ERR-APP-NOT-FOUND))
    )
    (asserts! (is-owner) ERR-NOT-OWNER)

    (map-set apps
      { slug: safe-slug }
      (merge app { featured: featured })
    )
    (ok true)
  )
)

;; ===========================
;; Read-only functions
;; ===========================

;; Fetch full app data by slug.
;; Returns (ok (some { ... })) if found, (ok none) if not registered.
(define-read-only (get-app (slug (string-ascii 100)))
  (ok (map-get? apps { slug: slug }))
)

;; Returns the total number of registered apps.
(define-read-only (get-app-count)
  (ok (var-get app-count))
)

;; Check whether an app is verified.
(define-read-only (is-app-verified (slug (string-ascii 100)))
  (match (map-get? apps { slug: slug })
    app (ok (get verified app))
    ERR-APP-NOT-FOUND
  )
)

;; Check whether an app is featured.
(define-read-only (is-app-featured (slug (string-ascii 100)))
  (match (map-get? apps { slug: slug })
    app (ok (get featured app))
    ERR-APP-NOT-FOUND
  )
)

;; Return the builder principal for a given slug.
(define-read-only (get-app-builder (slug (string-ascii 100)))
  (match (map-get? apps { slug: slug })
    app (ok (get builder app))
    ERR-APP-NOT-FOUND
  )
)
