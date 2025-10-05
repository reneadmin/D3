
const margin = { top: 10, right: 120, bottom: 100, left: 100 };
const width = 1000;
const height = 1000;

const svg = d3.select('#viz')
  .append('svg')
    .attr('width', width + margin.left + margin.right)
    .attr('height', height + margin.top + margin.bottom)
  .append('g')
    .attr('transform', `translate(${margin.left}, ${margin.top})`);


persona = [1,2,3]
var grads = svg.append("defs")
  .append("radialGradient").attr("id", "grad1").attr("cx","75%").attr( "cy", "25%").attr("spreadMethod","reflect")
  grads.append("stop")
  .attr("offset", "0%").attr("stop-color","white")
  grads.append("stop")
  .attr("offset", "100%").attr("stop-color", "blue")



const C = {persona: {height: 200, width: 100}}
path = d3.path();
path.moveTo(0, C.persona.height);
path.quadraticCurveTo(C.persona.width/2, 0, C.persona.width, C.persona.height);
gPerson = svg.append("g")
.append("path").attr("d",path).attr("fill", "url(#grad1)")



svg.append("g")
.attr("transform", 'translate(300, 100)')
  .append("image").attr("height","200").attr("width","300").attr("href","personas.png")

  