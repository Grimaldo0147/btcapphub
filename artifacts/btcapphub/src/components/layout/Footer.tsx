import { Link } from "wouter";
import { Github, Twitter, Mail } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-card border-t border-border mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2 group mb-4">
              <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary">
                <span className="text-white font-display font-bold text-lg">B</span>
              </div>
              <span className="font-display font-bold text-lg tracking-tight">
                BTCApp<span className="text-primary">Hub</span>
              </span>
            </Link>
            <p className="text-muted-foreground text-sm max-w-xs mb-6">
              The premier directory for discovering, exploring, and sharing the best applications built on and for the Bitcoin ecosystem.
            </p>
            <div className="flex items-center gap-4">
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                <Github className="w-5 h-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                <Mail className="w-5 h-5" />
              </a>
            </div>
          </div>
          
          <div>
            <h4 className="font-display font-semibold mb-4 text-foreground">Explore</h4>
            <ul className="space-y-3">
              <li><Link href="/apps" className="text-sm text-muted-foreground hover:text-primary transition-colors">All Apps</Link></li>
              <li><Link href="/apps?category=Wallets" className="text-sm text-muted-foreground hover:text-primary transition-colors">Wallets</Link></li>
              <li><Link href="/apps?category=Lightning" className="text-sm text-muted-foreground hover:text-primary transition-colors">Lightning Network</Link></li>
              <li><Link href="/apps?category=DeFi" className="text-sm text-muted-foreground hover:text-primary transition-colors">Bitcoin DeFi</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-display font-semibold mb-4 text-foreground">Participate</h4>
            <ul className="space-y-3">
              <li><Link href="/submit" className="text-sm text-muted-foreground hover:text-primary transition-colors">Submit an App</Link></li>
              <li><a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">API Documentation</a></li>
              <li><a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Guidelines</a></li>
            </ul>
          </div>
        </div>
        
        <div className="mt-12 pt-8 border-t border-border flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} BTCAppHub. Open source and community driven.
          </p>
          <div className="flex gap-6">
            <a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Privacy</a>
            <a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Terms</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
