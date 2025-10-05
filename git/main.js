const width = 1000;
const height = 600;
const nodeRadius = 20;

// Data structuur voor GitFlow-branches en merges
const gitFlowData = {
  nodes: [
    { id: "main", type: "main" },
    { id: "develop", type: "develop" },
    { id: "feature/login", type: "feature" },
    { id: "release/v1.0", type: "release" },
    { id: "hotfix/urgent", type: "hotfix" }
  ],
  links: [
    { source: "main", target: "develop", type: "branch" },
    { source: "develop", target: "feature/login", type: "branch" },
    { source: "feature/login", target: "develop", type: "merge" },
    { source: "develop", target: "release/v1.0", type: "branch" },
    { source: "release/v1.0", target: "main", type: "merge" },
    { source: "release/v1.0", target: "develop", type: "merge" },
    { source: "main", target: "hotfix/urgent", type: "branch" },
    { source: "hotfix/urgent", target: "main", type: "merge" },
    { source: "hotfix/urgent", target: "develop", type: "merge" }
  ]
};

// Kleurenschema voor branch-types
const colors = {
  main: "#ff6b6b",
  develop: "#4ecdc4",
  feature: "#45b7d1",
  release: "#96ceb4",
  hotfix: "#ff9999"
};

// SVG-container initialiseren
const svg = d3.select("body")
  .append("svg")
  .attr("width", width)
  .attr("height", height);

// Nodes en links toevoegen
const nodes = gitFlowData.nodes.map(d => d);
const links = gitFlowData.links.map(d => d);

// Force simulation configureren
const simulation = d3.forceSimulation(nodes)
  .force("link", d3.forceLink(links).id(d => d.id).distance(150))
  .force("charge", d3.forceManyBody().strength(-500))
  .force("center", d3.forceCenter(width / 2, height / 2));

// Links tekenen
const link = svg.append("g")
  .selectAll("path")
  .data(links)
  .enter().append("path")
  .attr("stroke", d => d.type === "merge" ? "#2c3e50" : "#95a5a6")
  .attr("stroke-dasharray", d => d.type === "merge" ? "5,5" : "0");

// Nodes tekenen
const node = svg.append("g")
  .selectAll("circle")
  .data(nodes)
  .enter().append("circle")
  .attr("r", nodeRadius)
  .attr("fill", d => colors[d.type])
  .call(d3.drag()
    .on("start", dragstarted)
    .on("drag", dragged)
    .on("end", dragended));

// Labels toevoegen
const labels = svg.append("g")
  .selectAll("text")
  .data(nodes)
  .enter().append("text")
  .text(d => d.id)
  .attr("dx", 25)
  .attr("dy", 5);

// Animatie updaten
simulation.on("tick", () => {
  link.attr("d", d => `M ${d.source.x} ${d.source.y} L ${d.target.x} ${d.target.y}`);
  node.attr("cx", d => d.x).attr("cy", d => d.y);
  labels.attr("x", d => d.x).attr("y", d => d.y);
});

// Drag-functies
function dragstarted(event) {
  if (!event.active) simulation.alphaTarget(0.3).restart();
  event.subject.fx = event.subject.x;
  event.subject.fy = event.subject.y;
}

function dragged(event) {
  event.subject.fx = event.x;
  event.subject.fy = event.y;
}

function dragended(event) {
  if (!event.active) simulation.alphaTarget(0);
  event.subject.fx = null;
  event.subject.fy = null;
}
