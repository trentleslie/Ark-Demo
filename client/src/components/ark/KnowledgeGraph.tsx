import { useMemo, useEffect, useState } from 'react';
import { 
  ReactFlow, 
  Controls, 
  Background, 
  useNodesState, 
  useEdgesState,
  Handle,
  Position,
  MarkerType
} from '@xyflow/react';
import dagre from 'dagre';
import { motion } from 'framer-motion';
import { Database, AlertTriangle, Pill, Activity } from 'lucide-react';

const nodeWidth = 180;
const nodeHeight = 60;

const getLayoutedElements = (nodes: any[], edges: any[], direction = 'LR') => {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));
  dagreGraph.setGraph({ rankdir: direction, nodesep: 50, ranksep: 150 });

  nodes.forEach((node) => {
    dagreGraph.setNode(node.id, { width: nodeWidth, height: nodeHeight });
  });

  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  dagre.layout(dagreGraph);

  const layoutedNodes = nodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    return {
      ...node,
      position: {
        x: nodeWithPosition.x - nodeWidth / 2,
        y: nodeWithPosition.y - nodeHeight / 2,
      },
    };
  });

  return { nodes: layoutedNodes, edges };
};

// Custom Node Components
const GeneNode = ({ data }: any) => (
  <div className="bg-genetic/90 border border-genetic shadow-[0_0_15px_rgba(14,116,144,0.5)] rounded-full px-4 py-2 min-w-[120px] text-center text-white relative flex flex-col items-center justify-center">
    <Handle type="target" position={Position.Left} className="!opacity-0" />
    <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wider">
      <AlertTriangle size={12} /> {data.name}
    </div>
    <div className="text-[9px] opacity-70 mt-0.5">{data.category.split(':')[1]}</div>
    <Handle type="source" position={Position.Right} className="!opacity-0" />
  </div>
);

const DrugNode = ({ data }: any) => (
  <div className="bg-biomarker/80 border border-biomarker shadow-[0_0_15px_rgba(124,58,237,0.3)] clip-hexagon px-6 py-3 min-w-[140px] text-center text-white relative flex flex-col items-center justify-center">
    <Handle type="target" position={Position.Left} className="!opacity-0" />
    <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wider">
      <Pill size={12} /> {data.name}
    </div>
    <div className="text-[9px] opacity-70 mt-0.5">{data.category.split(':')[1]}</div>
    <Handle type="source" position={Position.Right} className="!opacity-0" />
  </div>
);

const DiseaseNode = ({ data }: any) => (
  <div className="bg-clinical/80 border border-clinical shadow-[0_0_15px_rgba(180,83,9,0.3)] clip-diamond px-8 py-4 min-w-[160px] text-center text-white relative flex flex-col items-center justify-center">
    <Handle type="target" position={Position.Left} className="!opacity-0" />
    <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wider max-w-[120px] truncate justify-center">
      <Activity size={12} className="shrink-0" /> {data.name}
    </div>
    <div className="text-[9px] opacity-70 mt-0.5">{data.category.split(':')[1]}</div>
    <Handle type="source" position={Position.Right} className="!opacity-0" />
  </div>
);

const DefaultNode = ({ data }: any) => (
  <div className="bg-card/80 border border-border shadow-md rounded-md px-4 py-2 min-w-[120px] text-center text-white relative flex flex-col items-center justify-center">
    <Handle type="target" position={Position.Left} className="!opacity-0" />
    <div className="text-xs font-semibold tracking-wider">{data.name}</div>
    <div className="text-[9px] text-muted-foreground mt-0.5">{data.category.split(':')[1]}</div>
    <Handle type="source" position={Position.Right} className="!opacity-0" />
  </div>
);

const nodeTypes = {
  gene: GeneNode,
  drug: DrugNode,
  disease: DiseaseNode,
  default: DefaultNode
};

export default function KnowledgeGraph({ patient, selectedRecId }: any) {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (!patient || !patient.kraken_subgraphs) return;

    let subgraphsToRender = [];
    
    if (selectedRecId) {
      const rec = patient.recommendations.find((r: any) => r.id === selectedRecId);
      if (rec && patient.kraken_subgraphs[rec.subgraph_key]) {
        subgraphsToRender = [patient.kraken_subgraphs[rec.subgraph_key]];
      }
    } else {
      // Show first subgraph by default
      const firstKey = Object.keys(patient.kraken_subgraphs)[0];
      if (firstKey) {
        subgraphsToRender = [patient.kraken_subgraphs[firstKey]];
      }
    }

    if (subgraphsToRender.length === 0) return;

    // Combine all subgraphs (if multiple, though we usually just show one)
    const rawNodes = new Map();
    const rawEdges = [];

    subgraphsToRender.forEach(sg => {
      sg.nodes.forEach((n: any) => {
        if (!rawNodes.has(n.id)) {
          let type = 'default';
          if (n.category.includes('Gene')) type = 'gene';
          else if (n.category.includes('Drug') || n.category.includes('ChemicalEntity') || n.category.includes('SmallMolecule')) type = 'drug';
          else if (n.category.includes('Disease') || n.category.includes('Condition')) type = 'disease';

          rawNodes.set(n.id, {
            id: n.id,
            type,
            data: { name: n.name, category: n.category, id: n.id },
            position: { x: 0, y: 0 } // Layouted by dagre
          });
        }
      });

      sg.edges.forEach((e: any, idx: number) => {
        rawEdges.push({
          id: `${e.source}-${e.target}-${idx}`,
          source: e.source,
          target: e.target,
          label: e.predicate.split(':')[1]?.replace(/_/g, ' ') || e.predicate,
          animated: true,
          className: 'graph-edge-animated',
          style: { stroke: 'rgba(148, 163, 184, 0.4)', strokeWidth: 2 },
          labelStyle: { fill: '#94A3B8', fontSize: 10, fontFamily: 'monospace' },
          labelBgStyle: { fill: '#0F172A', fillOpacity: 0.8 },
          labelBgPadding: [4, 2],
          labelBgBorderRadius: 4,
          markerEnd: { type: MarkerType.ArrowClosed, color: 'rgba(148, 163, 184, 0.6)' },
          data: { sourceDb: e.source_db, edgeCount: e.edge_count }
        });
      });
    });

    const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(
      Array.from(rawNodes.values()), 
      rawEdges
    );

    setIsVisible(false);
    
    // Tiny delay to allow animation to trigger
    setTimeout(() => {
      setNodes(layoutedNodes);
      setEdges(layoutedEdges);
      setIsVisible(true);
    }, 50);

  }, [patient, selectedRecId, setNodes, setEdges]);

  return (
    <div className="w-full h-full relative">
      <div className="absolute top-4 left-4 z-10 bg-card/80 backdrop-blur border border-border px-3 py-2 rounded-lg flex items-center gap-2 text-xs font-medium text-muted-foreground shadow-lg">
        <Database size={14} className="text-primary" />
        KRAKEN Graph Source: {selectedRecId ? 'Path Isolation' : 'Primary Multi-omic Pathway'}
      </div>

      <motion.div 
        className="w-full h-full"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: isVisible ? 1 : 0, scale: isVisible ? 1 : 0.95 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.2 }}
          minZoom={0.5}
          maxZoom={2}
          proOptions={{ hideAttribution: true }}
          className="bg-transparent"
        >
          <Background color="#1E293B" gap={20} size={1} />
          <Controls 
            className="bg-card border-border fill-muted-foreground" 
            showInteractive={false}
          />
        </ReactFlow>
      </motion.div>
    </div>
  );
}