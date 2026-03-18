import { App } from "@workspace/api-client-react";
import { ExternalLink, ArrowRight, Layers } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface AppCardProps {
  app: App;
  index?: number;
}

const categoryColors: Record<string, string> = {
  Wallets: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  Lightning: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  Mining: "bg-stone-500/10 text-stone-400 border-stone-500/20",
  Trading: "bg-green-500/10 text-green-400 border-green-500/20",
  Education: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  Tools: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
  DeFi: "bg-pink-500/10 text-pink-400 border-pink-500/20",
  Other: "bg-gray-500/10 text-gray-400 border-gray-500/20",
};

export function AppCard({ app, index = 0 }: AppCardProps) {
  const badgeClass = categoryColors[app.category] || categoryColors.Other;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className="group relative flex flex-col h-full bg-card rounded-2xl border border-border overflow-hidden hover-lift"
    >
      {/* Subtle top gradient line */}
      <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      
      <div className="p-6 flex flex-col flex-grow">
        <div className="flex items-start justify-between mb-4">
          <div className="w-14 h-14 rounded-2xl bg-secondary border border-border flex items-center justify-center overflow-hidden shrink-0 shadow-inner">
            {app.logoUrl ? (
              <img src={app.logoUrl} alt={`${app.name} logo`} className="w-full h-full object-cover" />
            ) : (
              <Layers className="w-6 h-6 text-muted-foreground" />
            )}
          </div>
          
          <span className={cn("text-xs font-semibold px-3 py-1 rounded-full border", badgeClass)}>
            {app.category}
          </span>
        </div>
        
        <h3 className="font-display text-xl font-bold text-foreground mb-2 group-hover:text-primary transition-colors">
          {app.name}
        </h3>
        
        <p className="text-sm text-muted-foreground line-clamp-3 mb-6 flex-grow">
          {app.description}
        </p>
        
        <div className="mt-auto pt-4 border-t border-border flex items-center justify-between">
          <span className="text-xs text-muted-foreground">
            Added {new Date(app.submittedAt).toLocaleDateString()}
          </span>
          <a
            href={app.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-sm font-medium text-foreground hover:text-primary transition-colors"
          >
            Visit <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </a>
        </div>
      </div>
    </motion.div>
  );
}
