import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FileText, Pill, Salad, ActivitySquare, ExternalLink, ShieldCheck, Search, ChevronRight, X, Brain } from "lucide-react";

interface Recommendation {
  id: string;
  text: string;
  detail: string;
  category: string;
  evidence_grade: string;
  subgraph_key: string;
  sources: string[];
}

interface Patient {
  id: string;
  recommendations: Recommendation[];
  kraken_subgraphs: Record<string, any>;
}

interface RecommendationPanelProps {
  patient: Patient;
  selectedRecId: string | null;
  onSelectRec: (id: string | null) => void;
}

export default function RecommendationPanel({ patient, selectedRecId, onSelectRec }: RecommendationPanelProps) {
  const selectedRec = selectedRecId 
    ? patient.recommendations.find(r => r.id === selectedRecId) 
    : null;
    
  const subgraphData = selectedRec 
    ? patient.kraken_subgraphs[selectedRec.subgraph_key]
    : null;

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'pharmacological': return <Pill size={16} />;
      case 'nutritional': return <Salad size={16} />;
      case 'lifestyle': return <ActivitySquare size={16} />;
      case 'monitoring': return <Search size={16} />;
      default: return <FileText size={16} />;
    }
  };

  const getEvidenceColor = (grade: string) => {
    return grade === 'established' ? 'text-established border-established/30 bg-established/10' : 'text-hidden-gems border-hidden-gems/30 bg-hidden-gems/10';
  };

  return (
    <div className="h-full flex flex-col relative overflow-hidden bg-background/50">
      <div className="p-5 border-b border-border bg-card/50 backdrop-blur-md shrink-0">
        <h3 className="text-lg font-display font-medium text-foreground flex items-center gap-2">
          {selectedRecId ? (
            <>
              <button 
                onClick={() => onSelectRec(null)}
                className="hover:text-primary transition-colors p-1 -ml-1 rounded-md"
              >
                <ChevronRight size={18} className="rotate-180" />
              </button>
              Evidence Deep Dive
            </>
          ) : (
            'Actionable Recommendations'
          )}
        </h3>
        <p className="text-sm text-muted-foreground mt-1">
          {selectedRecId ? 'KRAKEN Graph Path Analysis' : 'Synthesized from KRAKEN Graph pathways'}
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-5 relative">
        <AnimatePresence mode="wait">
          {!selectedRecId ? (
            <motion.div 
              key="list"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-4"
            >
              {patient.recommendations.map((rec, i) => (
                <motion.div
                  key={rec.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.15 + 0.3 }}
                  onClick={() => onSelectRec(rec.id)}
                  className="bg-card hover:bg-card/80 border border-border hover:border-primary/50 rounded-xl p-4 cursor-pointer transition-all duration-300 group hover:shadow-[0_4px_20px_-5px_rgba(56,189,248,0.15)]"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className={`p-2 rounded-lg bg-background border border-border flex items-center justify-center ${
                      rec.category === 'pharmacological' ? 'text-primary' : 
                      rec.category === 'nutritional' ? 'text-genetic' : 
                      rec.category === 'lifestyle' ? 'text-biomarker' : 'text-clinical'
                    }`}>
                      {getCategoryIcon(rec.category)}
                    </div>
                    <div className={`text-[10px] px-2 py-1 rounded border uppercase tracking-wider font-semibold ${getEvidenceColor(rec.evidence_grade)}`}>
                      {rec.evidence_grade.replace('_', ' ')}
                    </div>
                  </div>
                  
                  <h4 className="font-medium text-foreground mb-2 leading-snug group-hover:text-primary transition-colors">
                    {rec.text}
                  </h4>
                  
                  <p className="text-xs text-muted-foreground mb-4 line-clamp-2">
                    {rec.detail}
                  </p>
                  
                  <div className="flex flex-wrap gap-2 mt-auto">
                    {rec.sources.map(source => (
                      <span key={source} className="text-[10px] bg-background border border-border px-2 py-0.5 rounded text-muted-foreground flex items-center gap-1">
                        <ExternalLink size={10} /> {source}
                      </span>
                    ))}
                  </div>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="detail"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              <div className="bg-card border border-border rounded-xl p-5 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -mr-10 -mt-10" />
                
                <div className="flex items-center gap-2 mb-4">
                  <div className={`text-[10px] px-2 py-1 rounded border uppercase tracking-wider font-semibold ${getEvidenceColor(selectedRec.evidence_grade)}`}>
                    {selectedRec.evidence_grade.replace('_', ' ')}
                  </div>
                  <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium flex items-center gap-1">
                    <ShieldCheck size={12} className="text-primary" /> Validated Path
                  </span>
                </div>
                
                <h4 className="text-lg font-medium text-foreground mb-3 leading-snug">
                  {selectedRec.text}
                </h4>
                
                <p className="text-sm text-muted-foreground mb-6">
                  {selectedRec.detail}
                </p>

                <div className="space-y-2">
                  <h5 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-2">Sources</h5>
                  <div className="flex flex-wrap gap-2">
                    {selectedRec.sources.map(source => (
                      <span key={source} className="text-xs bg-background border border-border px-2 py-1 rounded-md text-foreground flex items-center gap-1.5">
                        <ExternalLink size={12} className="text-muted-foreground" /> {source}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {subgraphData && (
                <div className="space-y-4">
                  <h5 className="text-sm font-display font-medium text-foreground flex items-center gap-2">
                    <ActivitySquare size={16} className="text-primary" />
                    Path Summary
                  </h5>
                  <div className="bg-card/50 border border-border rounded-xl p-4 text-sm text-muted-foreground leading-relaxed italic border-l-2 border-l-primary">
                    "{subgraphData.path_summary}"
                  </div>

                  <h5 className="text-sm font-display font-medium text-foreground flex items-center gap-2 mt-6">
                    <Search size={16} className="text-primary" />
                    Edge Evidence
                  </h5>
                  <div className="space-y-3 relative before:absolute before:inset-0 before:ml-[15px] before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
                    {subgraphData.edges.slice(0, 3).map((edge: any, i: number) => {
                      const sourceNode = subgraphData.nodes.find((n: any) => n.id === edge.source);
                      const targetNode = subgraphData.nodes.find((n: any) => n.id === edge.target);
                      
                      return (
                        <div key={i} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                          <div className="flex items-center justify-center w-8 h-8 rounded-full border border-border bg-card shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-[0_0_10px_rgba(0,0,0,0.5)] z-10">
                            <span className="w-2 h-2 rounded-full bg-primary" />
                          </div>
                          
                          <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-card border border-border p-3 rounded-lg shadow-sm">
                            <div className="flex flex-col gap-1">
                              <span className="text-xs font-mono text-primary truncate" title={sourceNode?.name || edge.source}>
                                {sourceNode?.name || edge.source}
                              </span>
                              <div className="flex items-center gap-2 text-[10px] text-muted-foreground uppercase">
                                <span className="w-4 h-[1px] bg-muted-foreground" />
                                {edge.predicate.split(':')[1] || edge.predicate}
                                <span className="w-4 h-[1px] bg-muted-foreground" />
                              </div>
                              <span className="text-xs font-mono text-genetic truncate" title={targetNode?.name || edge.target}>
                                {targetNode?.name || edge.target}
                              </span>
                            </div>
                            <div className="mt-2 pt-2 border-t border-border flex justify-between text-[10px]">
                              <span className="text-muted-foreground">Source: {edge.source_db.split(':')[1] || edge.source_db}</span>
                              <span className="text-muted-foreground font-mono">Edges: {edge.edge_count}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="mt-8 bg-gradient-to-br from-card to-background border border-primary/20 rounded-xl p-5 shadow-[0_0_15px_rgba(56,189,248,0.05)]">
                <h5 className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
                  <Brain size={16} className="text-primary" />
                  Why not generic AI?
                </h5>
                <div className="grid grid-cols-2 gap-4">
                  <div className="border border-established/30 bg-established/5 rounded-lg p-3">
                    <span className="text-[10px] uppercase text-established font-semibold mb-1 block">ARK Output</span>
                    <p className="text-xs text-foreground">Specific recommendation directly tied to patient's unique multi-omic profile and mapped pathways.</p>
                  </div>
                  <div className="border border-border bg-background rounded-lg p-3 opacity-60">
                    <span className="text-[10px] uppercase text-muted-foreground font-semibold mb-1 block">Standard LLM</span>
                    <p className="text-xs text-muted-foreground">"A generic recommendation would suggest atorvastatin 40mg daily." (No PGx consideration)</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}