const c = { "force": {
                "alpha": .8,
                "alphaTarget": .01,
                "alphaDecay": .005,
                "velocityDecay": .7,
                "timeout": 3000,
                "collide": {"radius":5}
              },
            "steps": {count: 200},
            "node"  : {"radius": 3},
            "station":{"radius": 50, 
                        "fill": {
                        "color":"lightgrey",
                        "opacity": 0.8
                      },  
                      "stroke": {"color": "lightgrey", "width": 5}},
            "layout": {"radius": 300, "cx": 100, "cy": 10},

}
const SCHEMAS =
  [
    //Sheet 1: Nodes
    {

      'id': {
        prop: 'id',
        type: Number
      },
      'step': {
        prop: 'step',
        type: Number
      },
      'station': {
        prop: 'station',
        type: Number
      }
      ,
      'station_prev': {
        prop: 'station_prev',
        type: Number
      }
      ,
      

} ,
{

  'stationCount': {
    prop: 'stationCount',
    type: Number
  },
}  

  ]

// set the dimensions and margins of the graph
var width = 1000
var height = 800

// append the svg object to the body of the page
var svg = d3.select("#viz")
  .append("svg")
    .attr("width",  width)
    .attr("height", height)


// A scale that gives a X target position for each group
var x = d3.scaleOrdinal()
  .domain([1, 2, 3, 4, 5, 6, 7, 8, 9])
  .range([10, 500, 800])

var y = d3.scaleOrdinal()
  .domain([1, 2, 3, 4, 5, 6, 7, 8, 9])
  .range([10, 100, 200,  800])

// // A color scale
// var color = d3.scaleOrdinal()
//   .domain([1, 2, 3])
//   .range([ "#F8766D", "#00BA38", "#619CFF"])
let color=  d3.scaleOrdinal(d3.schemeCategory10)
// Initialize the circle: all located at the center of the svg area
var stationGroup = svg.append("g").attr('id', 'stationGroup').attr('transform', `translate(${width/2},${height/2})`);
var nodeGroup    = svg.append("g").attr('id','nodeGroup').attr('transform', `translate(${width/2},${height/2})`);
;

let simulation = d3.forceSimulation()
.force(
  "x",
  d3.forceX().x(d=>{
    // console.log(d) 
    return projectRadial(stationCount, d.station, c.layout.cx, c.layout.cy, c.layout.radius)[0] 
  }
  )//.x(d=>  d.station_cx)
)
.force(
  "y",
  d3.forceY().y(d=>projectRadial(stationCount, d.station, c.layout.cx, c.layout.cy, c.layout.radius)[1])//y(d => d.station_cy)
)
.force(
  "link",
  d3
    .forceLink()
    .id(function (d) {
      return d.id;
    })
    .strength(function strength(link) {
      return (
        0.5 /
        Math.min(link.source.neighbor_count, link.target.neighbor_count)
      );
    })
    .distance(function (link) {
      return Math.sqrt(
        (link.source.x0 - link.target.x0) ** 2 +
          (link.source.y0 - link.target.y0) ** 2
      );
    })
)
.force("collide", d3.forceCollide().strength(.1).radius(c.force.collide.radius).iterations(1)) // Force that avoids circle overlapping
.alphaDecay(c.force.alphaDecay)
.velocityDecay(c.force.velocityDecay)
;


function stepTransition(nodes,step) {
  
  stepNodes = nodes.filter(n => n.step==step)
  // console.log('Transition', nodes, stepNodes)
  stepNodes.map(n => {
    n.x = projectRadial(stationCount,n.station_prev , c.layout.cx, c.layout.cy,c.layout.radius)[0]
    n.y = projectRadial(stationCount,n.station_prev , c.layout.cx, c.layout.cy,c.layout.radius)[1]
  }
)

  function tick() {
    
    nodeGroup.selectAll("circle").data(stepNodes).attr("cx", d => d.x).attr("cy", d=> d.y);
  
    }
       
    let   nodeSelectionCreateNode    = nodeGroup.selectAll("circle").data(stepNodes);
    // console.log('nodes:', nodes)

  nodeSelectionCreateNode
  .join(
      enter => {
        // console.log('enter')
          enter
          .append("circle")
          .attr('class','node')
          .attr('id', d=>d.id)
          .attr("r", c.node.radius)
          // .attr("cx", d => 100)
          // .attr("cy", d => 100)
          .style("fill", function(d){ return color(d.station)})
          .style("fill-opacity", 1)
          .attr("stroke", "black")
          .style("stroke-width", .1)
          //.call(d3.drag()                .on("start", dragstarted)               .on("drag", dragged)               .on("end", dragended));
        

      },
      update => {
        // console.log('update')
        // update.append('circle')
        //   .attr('cx', d=> d.x)
        //   .attr('cy', d=> d.y)
        //   .attr('fill', "black")
        // update
        //   .transition()
        //   .duration(1000)
        //   .attr('cx', d=> d.x)
        //   .attr('cy', d=> d.y)
          
        // update.transition().duration(7000).style("fill", function(d){ return color(d.station)})


      },
      exit => {}

  )

  simulation.nodes(stepNodes).on("tick", tick).alphaTarget(c.force.alphaTarget).alpha(c.force.alpha);
  
  return 

    }

function projectRadial(stationCount, station, centerX, centerY, radius) {
  // console.log('stationCount, station, centerX, centerY, radius', stationCount, station, centerX, centerY, radius)
  let sliceAngle = ((2*Math.PI))* (station / stationCount )


  x = centerX + radius * Math.cos(sliceAngle);
  y = centerY + radius * Math.sin(sliceAngle);
  return [x,y]
}

function drawStations(e, stationCount) {
  
  ///////////////////////////////////////////////////////////////
  // Draw stations
  // Should be based on the stations from the dataset
  ///////////////////////////////////////////////////////////////
  
  ///////////////////////////////////////////////////////////////
  //  ATTEMPT 1: fixed positions from dataset
  ///////////////////////////////////////////////////////////////
  // stations.map(s => {
  //   e.append('circle').attr('cx', s.x).attr('cy', s.y).attr('r', 100).attr('fill', 'lightgrey').attr('fill-opacity', 0.1).attr('stroke', 'lightgrey').attr('stroke-width', 1)
  // })

  ///////////////////////////////////////////////////////////////
  // ATTEMPT 2: d3.hierarchy & d3.cluster to produce a radial layout
  // Rejected bc it uses a rotate function on the node for radial layout
  // It does not compute the absolute x and y coordinates for the nodes
  // This was a big disappointment for me.
  ///////////////////////////////////////////////////////////////
  // let data = {"id": 0, "children": // the parent is the center node
  //   stations
  // };
  // let hierarchy = {"center" : {"id" : 0,  "children": data}
  //                 ,"x": width/2, "y": height/2,}
  // var root = d3.hierarchy(data)
  //   .sort((a,b) => b.height - a.height );
 
  // var treeLayout = d3.cluster()
  //     .size([360, c.layout.radius]);
  
  // treeLayout(root);

//   e.selectAll('circle.node')
//   .data(root.children)
//   .enter()
//   .append('circle')
//   .classed('node', true)
//   .attr('cx', d=>d.x)
//   .attr('cy', d => d.y)
//   .attr('r', 5)
//   .attr("fill", "red")
//   .attr('stroke', "darkgray")
//   .attr('stroke-width', 1)
//   // .attr("transform", d => ` rotate(${d.x}, 0, 0)    `);
  
// 



  ///////////////////////////////////////////////////////////////
  // ATTEMPT 3: Custom project function
  // Calculate x and y coordinates for all station nodes
  // Inputs are:
  // - total number of station nodes
  // - x and y coordinates of center nodes
  // - radius
  ///////////////////////////////////////////////////////////////
  
 
  const stations=[...Array(stationCount).keys()];
  e.selectAll('circle.node')
  .data(stations)
  .enter()
  .append('circle')
  .classed('node', true)
  .attr('cx', (d,i)=>projectRadial(stationCount, i, c.layout.cx, c.layout.cy, c.layout.radius)[0])
  .attr('cy', (d,i)=>projectRadial(stationCount, i, c.layout.cx, c.layout.cy, c.layout.radius)[1])
  .attr('r', d => c.station.radius)
  .attr("fill", c.station.fill.color)
  .attr("fill-opacity", c.station.fill.opacity)
  .attr('stroke', d => color(d))
  .attr('stroke-width', c.station.stroke.width)
  // .attr("transform", d => ` rotate(${d.x}, 0, 0)    `);
  

// e.append('circle').attr('cx', c.layout.cx).attr('cy', c.layout.cy).attr('r', c.layout.radius).attr('stroke', 'darkgrey').attr('fill', "none")

}

let nodesUnfiltered;
let lovUnfiltered;
let promiseList = [];
let stationCount ;

promiseList.push(fetch(`data/Process.xlsx`).then(response => response.blob()).then(blob => readXlsxFile(blob, { sheet: 1, schema: SCHEMAS[0] }).then((resolve, reject) => {  nodesUnfiltered = resolve.rows;   }))) 
promiseList.push(fetch(`data/Process.xlsx`).then(response => response.blob()).then(blob => readXlsxFile(blob, { sheet: 2, schema: SCHEMAS[1] }).then((resolve, reject) => { lovUnfiltered = resolve.rows;   }))) 
    // console.log('reject',reject, resolve)
Promise.all(promiseList)
  .then((resolve, reject) => {
    stationCount = lovUnfiltered[0].stationCount
    nodes    = nodesUnfiltered
    // console.log(lovUnfiltered, stationCount)
    
    drawStations(stationGroup,stationCount)

    
    const steps=[...Array(c.steps.count).keys()];
    steps.forEach(function(step,index) {
      setTimeout(function(){
          
        // console.log('s',step)

        stepTransition(nodes, step )
    
        }, index * c.force.timeout);
      })
    
    
    })



    
    /*
let data = {"name": "A", "children": [
                {"name": "B"},
                
                {"name": "D"},
                {"name": "G"},

                {"name": "K"},
                {"name": "L"},
                {"name": "K"},
                {"name": "L"},
                {"name": "K"},
                {"name": "L"},
                {"name": "K"},
                {"name": "L"},
                {"name": "K"},
                {"name": "L"},
                {"name": "K"},
                {"name": "L"},
                {"name": "K"},
                {"name": "L"},
                {"name": "K"},
                {"name": "L"},
                {"name": "K"},
                {"name": "L"},
                {"name": "K"},
                {"name": "L"},
                {"name": "K"},
                {"name": "L"},
                {"name": "K"},
                {"name": "L"},
                {"name": "K"},
                {"name": "L"},
                
                {"name": "O"}
            ]};
let treeLayout = d3.cluster()
            .size([360, c.layout.radius]);
var root = d3.hierarchy(data)
.sort((a,b) => b.height - a.height );
treeLayout(root)
console.log(root);
var treeLayout = d3.cluster()
    .size([360, c.layout.radius]);


var svg7 = d3.select("svg#demo7");

// draw nodes
svg7.select('g.nodes')
  .selectAll('circle.node')
  .data(root.descendants())
  .enter()
  .append('circle')
  .classed('node', true)
  .attr('cx', 0)
  .attr('cy', d => -d.y)
  .attr('r', 5)
  .attr("fill", "lightblue")
  .attr('stroke', "darkgray")
  .attr('stroke-width', 1)
  .attr("transform", d => `
      rotate(${d.x}, 0, 0)
  `);

var lineGen = d3.lineRadial()
  .angle(d => d.x * Math.PI / 180)
  .radius(d => d.y);

var linkGen =  d3.linkRadial()
  .angle(d => d.x * Math.PI / 180)
  .radius(d => d.y);

// draw links
svg7.select('g.links')
  .selectAll('path.link')
  .data(root.links())
  .enter()
  .append("path")
  .classed('link', true)
  .attr('stroke', "darkgray")
  .attr('stroke-width', 2)
  //.attr("d", linkGen);
  .attr("d", (d) => lineGen([d.target, d.source]));

*/


/*
/////////////////////////////////////////////////////////
// DRAG 
/////////////////////////////////////////////////////////

function dragstarted(d) {
  if (!d3.event.active) simulation.alphaTarget(.03).restart();
  d.fx = d.x;
  d.fy = d.y;
}
function dragged(d) {
  d.fx = d3.event.x;
  d.fy = d3.event.y;
}
function dragended(d) {
  if (!d3.event.active) simulation.alphaTarget(.03);
  d.fx = null;
  d.fy = null;
}
//
*/
