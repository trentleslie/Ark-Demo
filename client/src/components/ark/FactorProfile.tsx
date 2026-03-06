import { motion } from "framer-motion";
import { arkData } from "@/lib/data";

interface Factor {
  type: string;
  name: string;
  width?: number;
}

interface FactorProfileProps {
  factors: Factor[];
  isComparison?: boolean;
}

export default function FactorProfile({ factors, isComparison = false }: FactorProfileProps) {
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  const item = {
    hidden: { opacity: 0, x: -20 },
    show: { opacity: 1, x: 0 }
  };

  const barVariants = {
    hidden: { width: 0 },
    show: (width: number) => ({
      width: `${width * 100}%`,
      transition: { type: "spring", stiffness: 50, damping: 12 }
    })
  };

  const groupedFactors = {
    genetic: factors.filter(f => f.type === 'genetic'),
    biomarker: factors.filter(f => f.type === 'biomarker'),
    clinical: factors.filter(f => f.type === 'clinical'),
  };

  const renderGroup = (title: string, items: Factor[], colorClass: string, bgClass: string) => {
    if (items.length === 0) return null;
    
    return (
      <div className="mb-6 last:mb-0">
        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          {title}
        </h4>
        <div className="space-y-3">
          {items.map((factor, i) => (
            <motion.div key={`${factor.name}-${i}`} variants={item} className="relative">
              <div className="flex justify-between text-xs mb-1">
                <span className="font-medium text-foreground">{factor.name}</span>
                <span className="text-muted-foreground font-mono">{(factor.width || 0.5).toFixed(2)}</span>
              </div>
              <div className="h-1.5 w-full bg-background rounded-full overflow-hidden border border-border">
                <motion.div 
                  custom={factor.width || 0.5}
                  variants={barVariants}
                  className={`h-full rounded-full ${colorClass} relative`}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent to-white/30" />
                </motion.div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className={`w-full ${isComparison ? 'space-y-4' : ''}`}
    >
      {renderGroup('Genomic Factors', groupedFactors.genetic, 'bg-genetic', 'bg-genetic/10')}
      {renderGroup('Laboratory / Biomarkers', groupedFactors.biomarker, 'bg-biomarker', 'bg-biomarker/10')}
      {renderGroup('Clinical Observation', groupedFactors.clinical, 'bg-clinical', 'bg-clinical/10')}
    </motion.div>
  );
}