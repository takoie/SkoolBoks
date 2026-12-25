import { useOrdskyStore } from "../store/useOrdskyStore";
import { getConnectionPath } from "../utils/geometry";
import { NODE_COLORS, getLineColor } from "../utils/nodeStyles";

export default function SvgConnections({ session, connectPosition }) {
  const selectedConnectionId = useOrdskyStore((s) => s.selectedConnectionId);
  const deleteConnection = useOrdskyStore((s) => s.deleteConnection);
  const connectingFromId = useOrdskyStore((s) => s.connectingFromId);

  const nodeMap = new Map(session.nodes.map((n) => [n.id, n]));
  const connectingFrom = nodeMap.get(connectingFromId);

  function renderConnection(conn) {
    const from = nodeMap.get(conn.fromNodeId);
    const to = nodeMap.get(conn.toNodeId);
    if (!from || !to) return null;

    const isSelected = selectedConnectionId === conn.id;
    const { d, midX, midY } = getConnectionPath(from, to);
    const colorId = to.color !== "primary" ? to.color : from.color;
    const markerId = NODE_COLORS[colorId] ? colorId : "primary";

    return (
      <g key={conn.id} data-connection-id={conn.id} className="pointer-events-auto cursor-pointer">
        <path d={d} fill="none" stroke="transparent" strokeWidth={28} />
        {isSelected && (
          <path d={d} fill="none" className="stroke-base-content/40" strokeWidth={12} />
        )}
        <path
          d={d}
          fill="none"
          style={{ stroke: conn.color || getLineColor(colorId) }}
          strokeWidth={isSelected ? 4 : 3}
          strokeLinecap="round"
          markerEnd={conn.arrow === "none" ? undefined : `url(#arrow-${markerId})`}
        />
        {conn.label && (
          <text
            x={midX}
            y={midY - 8}
            textAnchor="middle"
            fontSize={16}
            fontWeight={600}
            className="fill-base-content"
          >
            {conn.label}
          </text>
        )}
        {isSelected && (
          <g
            role="button"
            aria-label="Slett koblingen"
            transform={`translate(${midX} ${midY})`}
            onClick={() => deleteConnection(conn.id)}
          >
            <circle r={20} className="fill-error" />
            <path d="M-7-7 7 7M7-7-7 7" className="stroke-error-content" strokeWidth={3} />
          </g>
        )}
      </g>
    );
  }

  return (
    <svg className="pointer-events-none absolute top-0 left-0 size-px overflow-visible">
      <defs>
        {Object.keys(NODE_COLORS).map((id) => (
          <marker
            key={id}
            id={`arrow-${id}`}
            viewBox="0 0 12 12"
            refX="4"
            refY="6"
            markerWidth="5"
            markerHeight="5"
            orient="auto"
          >
            <path d="M1 1 11 6 1 11z" style={{ fill: getLineColor(id) }} />
          </marker>
        ))}
      </defs>
      {session.connections.map(renderConnection)}
      {connectingFrom && connectPosition && (
        <path
          d={`M ${connectingFrom.x} ${connectingFrom.y} L ${connectPosition.x} ${connectPosition.y}`}
          fill="none"
          className="stroke-base-content"
          strokeWidth={4}
          strokeDasharray="8 6"
        />
      )}
    </svg>
  );
}
