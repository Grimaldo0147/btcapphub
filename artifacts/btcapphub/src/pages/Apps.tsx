import { useState, useMemo } from "react";
import { useListApps } from "@workspace/api-client-react";
import { Search, Filter, AppWindow } from "lucide-react";
import { AppCard } from "@/components/AppCard";
import { cn } from "@/lib/utils";

const CATEGORIES = ["All", "Wallets", "Lightning", "Mining", "Trading", "Education", "Tools", "DeFi", "Other"];

export function Apps() {
  const { data: apps, isLoading } = useListApps();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filteredApps = useMemo(() => {
    if (!apps) return [];
    
    return apps.filter(app => {
      const matchesSearch = app.name.toLowerCase().includes(search.toLowerCase()) || 
                            app.description.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = selectedCategory === "All" || app.category === selectedCategory;
      
      return matchesSearch && matchesCategory;
    }).sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
  }, [apps, search, selectedCategory]);

  return (
    <div className="min-h-screen pt-28 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="mb-12">
          <h1 className="font-display text-4xl font-bold mb-4">App Directory</h1>
          <p className="text-muted-foreground text-lg max-w-2xl">
            Explore the ecosystem. Find exactly what you need to interact with the Bitcoin network.
          </p>
        </div>

        {/* Filters and Search Bar */}
        <div className="glass-panel p-4 rounded-2xl mb-10 flex flex-col lg:flex-row gap-4 justify-between items-start lg:items-center sticky top-24 z-30 shadow-2xl shadow-black/50">
          <div className="relative w-full lg:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search apps, wallets, tools..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-background border-2 border-border rounded-xl pl-10 pr-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
            />
          </div>
          
          <div className="flex items-center gap-2 overflow-x-auto w-full lg:w-auto pb-2 lg:pb-0 hide-scrollbar scroll-smooth">
            <Filter className="w-4 h-4 text-muted-foreground mr-2 shrink-0 hidden sm:block" />
            {CATEGORIES.map(category => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={cn(
                  "shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 border",
                  selectedCategory === category
                    ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20"
                    : "bg-background text-muted-foreground border-border hover:border-primary/50 hover:text-foreground"
                )}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* Results */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="h-[280px] bg-card/50 animate-pulse rounded-2xl border border-border" />
            ))}
          </div>
        ) : filteredApps.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredApps.map((app, i) => (
              <AppCard key={app.id} app={app} index={i} />
            ))}
          </div>
        ) : (
          <div className="py-32 flex flex-col items-center justify-center text-center bg-card/30 rounded-3xl border border-dashed border-border">
            <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-4">
              <AppWindow className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="font-display text-xl font-semibold mb-2">No apps found</h3>
            <p className="text-muted-foreground max-w-sm">
              We couldn't find any apps matching your current search or category filters.
            </p>
            {(search || selectedCategory !== "All") && (
              <button
                onClick={() => { setSearch(""); setSelectedCategory("All"); }}
                className="mt-6 text-primary hover:underline font-medium"
              >
                Clear all filters
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
