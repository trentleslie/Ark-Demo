import { useState } from "react";
import { arkData } from "@/lib/data";
import PatientSelector from "@/components/ark/PatientSelector";
import FactorProfile from "@/components/ark/FactorProfile";
import KnowledgeGraph from "@/components/ark/KnowledgeGraph";
import RecommendationPanel from "@/components/ark/RecommendationPanel";
import { Activity, Beaker, Brain, Fingerprint } from "lucide-react";

export default function Home() {
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [selectedRecId, setSelectedRecId] = useState<string | null>(null);
  const [isGraphLoading, setIsGraphLoading] = useState(false);
  const [showComparison, setShowComparison] = useState(false);

  const patient = selectedPatientId ? arkData.patients[selectedPatientId as keyof typeof arkData.patients] : null;

  const handleSelectPatient = (id: string) => {
    setSelectedPatientId(id);
    setSelectedRecId(null);
    setIsGraphLoading(true);
    setShowComparison(false);
    setTimeout(() => {
      setIsGraphLoading(false);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col overflow-hidden">
      {/* Header */}
      <header className="h-16 border-b border-border bg-card/50 backdrop-blur-sm flex items-center justify-between px-6 shrink-0 z-10 relative">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-primary/20 flex items-center justify-center text-primary">
            <Brain size={20} className="text-primary" />
          </div>
          <div>
            <h1 className="font-display font-semibold text-lg leading-tight">ARK</h1>
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-medium">Actionable Recommendation Knowledge Engine</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-xs text-muted-foreground hidden md:flex items-center gap-2 mr-4 bg-background px-3 py-1.5 rounded-full border border-border">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
            Powered by KRAKEN Knowledge Graph
          </div>
          <button 
            className={`text-sm px-4 py-2 rounded-md transition-colors ${showComparison ? 'bg-primary text-primary-foreground' : 'bg-card hover:bg-card/80 border border-border text-foreground'}`}
            onClick={() => setShowComparison(!showComparison)}
          >
            Compare Patients
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex overflow-hidden relative">
        {!selectedPatientId && !showComparison ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-8 z-10">
            <div className="max-w-3xl w-full">
              <div className="text-center mb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <h2 className="text-3xl font-display font-light mb-4 text-foreground">Select a patient profile to analyze</h2>
                <p className="text-muted-foreground text-lg">ARK synthesizes genomic, biomarker, and clinical data to surface personalized, evidence-based interventions.</p>
              </div>
              <PatientSelector onSelect={handleSelectPatient} />
            </div>
          </div>
        ) : showComparison ? (
          <div className="w-full h-full overflow-auto p-6 z-10">
            <div className="flex gap-6 max-w-7xl mx-auto">
              {Object.values(arkData.patients).map((p, idx) => (
                <div key={p.id} className={`flex-1 animate-in fade-in slide-in-from-bottom-4`} style={{ animationDelay: `${idx * 150}ms` }}>
                  <div className="bg-card rounded-xl border border-border p-5 h-full flex flex-col">
                    <h3 className="text-xl font-display font-medium mb-1">Patient {Object.keys(arkData.patients)[idx]}</h3>
                    <p className="text-sm text-muted-foreground mb-6 line-clamp-2">{p.profile.description}</p>
                    <div className="flex-1">
                      <FactorProfile factors={p.profile.factors} isComparison={true} />
                    </div>
                    <button 
                      className="mt-6 w-full py-2 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 rounded-md transition-colors"
                      onClick={() => handleSelectPatient(Object.keys(arkData.patients)[idx])}
                    >
                      Analyze Profile
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <>
            {/* Left Panel - 25% */}
            <div className="w-1/4 min-w-[300px] border-r border-border bg-card/30 flex flex-col z-10">
              <div className="p-5 border-b border-border">
                <button 
                  onClick={() => setSelectedPatientId(null)}
                  className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 mb-4 transition-colors"
                >
                  ← Back to Directory
                </button>
                <div className="flex items-center gap-3 mb-2 animate-in fade-in">
                  <div className="w-10 h-10 rounded-full bg-card border border-border flex items-center justify-center text-xl font-display">
                    {selectedPatientId}
                  </div>
                  <div>
                    <h2 className="text-xl font-display font-medium">Patient {selectedPatientId}</h2>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Fingerprint size={12} /> Genotyped
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex-1 overflow-auto p-5">
                <h3 className="text-sm font-medium mb-4 text-foreground/80 flex items-center gap-2 uppercase tracking-wide">
                  <Activity size={14} /> Comprehensive Risk Profile
                </h3>
                {patient && <FactorProfile factors={patient.profile.factors} />}
              </div>
            </div>

            {/* Center Panel - 45% */}
            <div className="flex-1 relative bg-[#0a0f1d] z-0">
              {isGraphLoading ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="relative w-24 h-24 mb-6">
                    <div className="absolute inset-0 border-t-2 border-primary rounded-full animate-spin"></div>
                    <div className="absolute inset-2 border-r-2 border-biomarker rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
                    <div className="absolute inset-4 border-b-2 border-genetic rounded-full animate-spin" style={{ animationDuration: '2s' }}></div>
                    <div className="absolute inset-0 flex items-center justify-center text-primary">
                      <Brain size={24} className="animate-pulse" />
                    </div>
                  </div>
                  <h3 className="text-lg font-medium text-foreground mb-2">Querying KRAKEN Engine...</h3>
                  <p className="text-sm text-muted-foreground max-w-sm text-center">
                    Traversing 86+ entity categories and 113+ relationship types to map multi-omic pathways to clinical outcomes.
                  </p>
                </div>
              ) : patient ? (
                <KnowledgeGraph 
                  patient={patient} 
                  selectedRecId={selectedRecId} 
                />
              ) : null}
            </div>

            {/* Right Panel - 30% */}
            <div className="w-[30%] min-w-[350px] border-l border-border bg-card/30 flex flex-col z-10 shadow-[-10px_0_30px_-15px_rgba(0,0,0,0.5)]">
              {patient && !isGraphLoading && (
                <RecommendationPanel 
                  patient={patient} 
                  selectedRecId={selectedRecId}
                  onSelectRec={setSelectedRecId}
                />
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}