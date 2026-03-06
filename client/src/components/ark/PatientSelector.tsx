import { motion } from "framer-motion";
import { User, Activity, AlertTriangle } from "lucide-react";
import { arkData } from "@/lib/data";

interface PatientSelectorProps {
  onSelect: (id: string) => void;
}

export default function PatientSelector({ onSelect }: PatientSelectorProps) {
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full"
    >
      {Object.entries(arkData.patients).map(([key, patient]) => (
        <motion.button
          key={patient.id}
          variants={item}
          whileHover={{ y: -5, scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onSelect(key)}
          className="bg-card border border-border rounded-xl p-6 text-left relative overflow-hidden group hover:border-primary/50 hover:shadow-[0_0_30px_-5px_rgba(56,189,248,0.3)] transition-all duration-300"
        >
          {/* Decorative background glow */}
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          
          <div className="relative z-10">
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 rounded-full bg-background border border-border flex items-center justify-center">
                <User size={20} className="text-primary" />
              </div>
              <div className="flex gap-1">
                <div className="w-2 h-2 rounded-full bg-genetic animate-pulse" />
                <div className="w-2 h-2 rounded-full bg-biomarker animate-pulse" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 rounded-full bg-clinical animate-pulse" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
            
            <h3 className="text-2xl font-display font-medium mb-2 text-foreground">
              Patient {key}
            </h3>
            
            <p className="text-sm text-muted-foreground mb-6 line-clamp-3">
              {patient.profile.description}
            </p>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground flex items-center gap-1.5">
                  <AlertTriangle size={14} className="text-genetic" /> 
                  Genomic Risks
                </span>
                <span className="font-mono text-foreground">
                  {patient.profile.factors.filter(f => f.type === 'genetic').length} found
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground flex items-center gap-1.5">
                  <Activity size={14} className="text-biomarker" /> 
                  Biomarkers
                </span>
                <span className="font-mono text-foreground">
                  {patient.profile.factors.filter(f => f.type === 'biomarker').length} flags
                </span>
              </div>
            </div>
            
            <div className="mt-6 pt-4 border-t border-border flex items-center justify-between group-hover:text-primary transition-colors">
              <span className="text-sm font-medium">Load Profile</span>
              <span>→</span>
            </div>
          </div>
        </motion.button>
      ))}
    </motion.div>
  );
}