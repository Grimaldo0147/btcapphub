import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { CheckCircle2, Loader2, Sparkles } from "lucide-react";
import { useSubmitApp } from "@workspace/api-client-react";
import { motion } from "framer-motion";

const submitSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(50),
  description: z.string().min(10, "Description must be at least 10 characters").max(300),
  url: z.string().url("Must be a valid URL"),
  category: z.enum(["Wallets", "Lightning", "Mining", "Trading", "Education", "Tools", "DeFi", "Other"], {
    required_error: "Please select a category",
  }),
  logoUrl: z.string().url("Must be a valid URL").optional().or(z.literal('')),
});

type SubmitFormValues = z.infer<typeof submitSchema>;

export function Submit() {
  const [, setLocation] = useLocation();
  const [isSuccess, setIsSuccess] = useState(false);
  
  const submitMutation = useSubmitApp();
  
  const form = useForm<SubmitFormValues>({
    resolver: zodResolver(submitSchema),
    defaultValues: {
      name: "",
      description: "",
      url: "",
      category: "Wallets",
      logoUrl: "",
    },
  });

  const onSubmit = (data: SubmitFormValues) => {
    // If logoUrl is empty string, make it undefined to match API schema if needed
    const payload = {
      ...data,
      logoUrl: data.logoUrl || undefined
    };
    
    submitMutation.mutate({ data: payload }, {
      onSuccess: () => {
        setIsSuccess(true);
        setTimeout(() => {
          setLocation("/apps");
        }, 2500);
      }
    });
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen pt-32 pb-24 flex items-center justify-center px-4">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="max-w-md w-full bg-card p-10 rounded-3xl border border-primary/30 shadow-2xl shadow-primary/10 text-center"
        >
          <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10 text-primary" />
          </div>
          <h2 className="font-display text-3xl font-bold mb-3">App Submitted!</h2>
          <p className="text-muted-foreground mb-8">
            Thank you for contributing to the Bitcoin ecosystem. Your app has been added to the directory.
          </p>
          <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{ duration: 2.5, ease: "linear" }}
              className="h-full bg-primary"
            />
          </div>
          <p className="text-xs text-muted-foreground mt-4">Redirecting you...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-28 pb-24">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-2xl mb-4">
            <Sparkles className="w-8 h-8 text-primary" />
          </div>
          <h1 className="font-display text-4xl font-bold mb-4">Submit an App</h1>
          <p className="text-muted-foreground text-lg">
            Built something cool on Bitcoin? Add it to the hub so the community can discover it.
          </p>
        </div>

        <div className="bg-card rounded-3xl border border-border p-6 md:p-10 shadow-xl shadow-black/20 relative overflow-hidden">
          {/* Subtle background flair */}
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
          
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 relative z-10">
            
            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground">App Name *</label>
              <input
                {...form.register("name")}
                className="w-full bg-background border-2 border-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
                placeholder="e.g. Strike, Mutiny, Mempool.space"
              />
              {form.formState.errors.name && (
                <p className="text-destructive text-sm mt-1">{form.formState.errors.name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground">Website URL *</label>
              <input
                {...form.register("url")}
                className="w-full bg-background border-2 border-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
                placeholder="https://..."
              />
              {form.formState.errors.url && (
                <p className="text-destructive text-sm mt-1">{form.formState.errors.url.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground">Category *</label>
              <select
                {...form.register("category")}
                className="w-full bg-background border-2 border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all appearance-none"
              >
                <option value="Wallets">Wallets</option>
                <option value="Lightning">Lightning</option>
                <option value="Mining">Mining</option>
                <option value="Trading">Trading</option>
                <option value="Education">Education</option>
                <option value="Tools">Tools</option>
                <option value="DeFi">DeFi</option>
                <option value="Other">Other</option>
              </select>
              {form.formState.errors.category && (
                <p className="text-destructive text-sm mt-1">{form.formState.errors.category.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground">Short Description *</label>
              <textarea
                {...form.register("description")}
                rows={3}
                className="w-full bg-background border-2 border-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all resize-none"
                placeholder="Describe what the app does in 1-2 sentences..."
              />
              {form.formState.errors.description && (
                <p className="text-destructive text-sm mt-1">{form.formState.errors.description.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground flex items-center justify-between">
                Logo URL
                <span className="text-muted-foreground font-normal">Optional</span>
              </label>
              <input
                {...form.register("logoUrl")}
                className="w-full bg-background border-2 border-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
                placeholder="https://.../logo.png"
              />
              {form.formState.errors.logoUrl && (
                <p className="text-destructive text-sm mt-1">{form.formState.errors.logoUrl.message}</p>
              )}
            </div>

            {submitMutation.isError && (
              <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                Failed to submit app. Please try again.
              </div>
            )}

            <button
              type="submit"
              disabled={submitMutation.isPending}
              className="w-full px-8 py-4 mt-4 rounded-xl bg-gradient-to-r from-primary to-orange-500 text-primary-foreground font-bold text-lg shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/40 hover:-translate-y-0.5 active:translate-y-0 active:shadow-md disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none transition-all duration-200 ease-out flex items-center justify-center gap-2"
            >
              {submitMutation.isPending ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Submitting...
                </>
              ) : (
                "Submit Application"
              )}
            </button>
            
          </form>
        </div>
      </div>
    </div>
  );
}
