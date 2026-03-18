import { Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowRight, Zap, Shield, Blocks, Cpu } from "lucide-react";
import { useListApps } from "@workspace/api-client-react";
import { AppCard } from "@/components/AppCard";

export function Home() {
  const { data: apps, isLoading } = useListApps();
  
  // Get 6 most recent apps
  const recentApps = apps 
    ? [...apps].sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()).slice(0, 6)
    : [];

  const features = [
    { icon: Zap, title: "Lightning Fast", description: "Discover apps leveraging the Lightning Network for instant, low-fee microtransactions." },
    { icon: Shield, title: "Self-Custody", description: "Find tools that help you take control of your own keys and secure your wealth." },
    { icon: Blocks, title: "Layer 2 & DeFi", description: "Explore the growing ecosystem of Bitcoin layers, sidechains, and decentralized finance." },
    { icon: Cpu, title: "Node & Mining", description: "Resources to run your own node, participate in consensus, and mine Bitcoin." }
  ];

  return (
    <div className="min-h-screen pt-20 pb-24">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-32">
        {/* Background Image (Declared in requirements.yaml) */}
        <div className="absolute inset-0 z-0">
          <img 
            src={`${import.meta.env.BASE_URL}images/hero-bg.png`}
            alt="Hero abstract background" 
            className="w-full h-full object-cover opacity-60 mix-blend-screen"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/80 to-background" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary mb-8">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              <span className="text-sm font-semibold tracking-wide uppercase">The Bitcoin Standard</span>
            </div>
            
            <h1 className="font-display text-5xl md:text-7xl font-extrabold text-white tracking-tight mb-6">
              Discover the <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-yellow-400">Best Bitcoin Apps</span>
            </h1>
            
            <p className="max-w-2xl mx-auto text-xl text-muted-foreground mb-10">
              The premier directory for exploring wallets, tools, Lightning services, and the entire thriving ecosystem built on Bitcoin.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/apps"
                className="w-full sm:w-auto px-8 py-4 rounded-full bg-primary text-primary-foreground font-semibold text-lg hover:bg-primary/90 hover:shadow-[0_0_30px_rgba(247,147,26,0.3)] hover:-translate-y-0.5 transition-all duration-300"
              >
                Explore Directory
              </Link>
              <Link
                href="/submit"
                className="w-full sm:w-auto px-8 py-4 rounded-full bg-secondary text-foreground border border-border font-semibold text-lg hover:bg-secondary/80 hover:border-primary/50 transition-all duration-300"
              >
                Submit an App
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features/Categories Intro */}
      <section className="py-24 bg-card/30 border-y border-border relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl font-bold mb-4">Everything You Need</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">From secure self-custody to instant global payments, find the right tools for your Bitcoin journey.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, i) => (
              <motion.div 
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                className="p-6 rounded-2xl bg-background border border-border hover:border-primary/30 transition-colors group"
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-display font-semibold text-lg mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Latest Additions */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-12">
            <div>
              <h2 className="font-display text-3xl font-bold mb-2 text-glow">Recently Added</h2>
              <p className="text-muted-foreground">The newest projects building on Bitcoin.</p>
            </div>
            <Link 
              href="/apps" 
              className="hidden sm:flex items-center gap-2 text-primary font-medium hover:text-primary/80 transition-colors"
            >
              View all apps <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-[280px] bg-card/50 animate-pulse rounded-2xl border border-border" />
              ))}
            </div>
          ) : recentApps.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recentApps.map((app, i) => (
                <AppCard key={app.id} app={app} index={i} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-card rounded-2xl border border-dashed border-border">
              <Blocks className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
              <h3 className="font-display text-lg font-medium mb-1">No apps found</h3>
              <p className="text-muted-foreground">The directory is currently empty.</p>
            </div>
          )}
          
          <div className="mt-10 sm:hidden">
            <Link 
              href="/apps" 
              className="flex items-center justify-center w-full py-4 rounded-xl bg-secondary text-foreground font-medium"
            >
              View all apps
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
