import './styles.css'
// DL this imports the stylesheet
import * as d3 from 'd3'
//DL * means everything, 'd3' is the folder inside node_modules its different from the 'as d3' because that establishes the library name I guess
import { annotation } from 'd3-svg-annotation'
//DL annotation is a specific tool inside of the d3-svg-annotation

const mdColor = "#e7ae34"
const usColor = "#2b2bb0"
//DL I am guessing this is just establishing two colors that will be themes for the page, calling them out by hex code and establishing their variable names

// 1. ACCESS DATA *******************************
const data = await d3.csv("data/3party-data.csv")
//DL const declares an object and named it data, data/3party-data.csv points at the data folder inside of public because thats what VITE does automatically (it points at public by default). d3.csv the the d3 equivalent of R's read_csv, it tells the code to treat this file with the d3.csv method. await means that the rest of the code waits for that file to be fully loaded


console.log("look mah I named a console log:", data)
//DL test of using console log, test of naming console log

// 2. DRAW CANVAS  *******************************
const margin = {
   top: 50,
   right: 30,
   bottom: 50,
   left: 20
 }
 //DL this is an object, a list of named values. Like a json. json is short for javascript object syntax (hey big Meltz full disclosure I am having claude teach this to me socratically step by step. You can tell I am asking questions and integrating it into my understanding). The top right bottom left names (keys) could be anything (apple pear cherry grape) because its in the const object notation. The format is similar to how css does margins for comprehension.

const width = 800 - margin.left - margin.right
const height = 500 - margin.top - margin.bottom
//DL container width and height. the dot is how you move down a layer in json notation, so you go to the margin const then go a layer down with the . then select left right top or bottom

 const svg = d3.select("svg")
 //DL this targets svg in the html code, if there were multiple SVG tags or if one had a class/id then you would note it with quotes and a # for id or . for class name. the d3.select command wraps the element with a d3 package, makes it responsive to d3 commands
   .attr("width", width + margin.left + margin.right)
   .attr("height", height + margin.top + margin.bottom)
   //.attr is a method, or a sub function inside this d3.select function, in the selection folder. Because its after the d3.select (the line break is cosmetic) the program knows that selections can have .attr, It is specifically used to set html/css attributes to an object in this case an svg. right now we're setting the width and height as if we put them in the html itself. There are other methods like .style() 


 const chart = svg.append("g")
 // DL svg is a d3 object which means the .append command can work on it, you are appending the "g" tag to it, creating one where there was none. if what was inside the "" was "banana" the tag would say banana, though html doesnt know what a banana is, its a yellow fruit!! Machines will not replace us.
   .classed("chart", true)
   //DL establishes the class of the g object 
   .attr("transform", `translate(${margin.left}, ${margin.top})`)
   //DL Ok this is a hard one because I didnt get to translations in html/css transform is a command then translate is a kind of command. the ${} is a condition of the backtick environment, when operating in that environment the ${} replaces the direct text output for the evaluation of the variable named within the ${}

// 3. CREATE X AXIS *******************************
const xScale = d3
// DL creates constant conformant to d3
   .scaleBand()
   //theres no argument so there must be some discrete set of choices that scaleband is a selection for
   .domain(data.map(d => +d.election))
   //DL we havent established what d is, map has to be some kind of general function not a d3 thing because its not inside a d3 object
   .range([0, width])
   // actual location of where the line starts and ends within the g container
   .padding(0.4)
   //padding on the left and right inside the line

const xAxis = chart
   .append("g")
   //DL adds something onto g
   .attr("transform", `translate(0, ${height})`)
   //DL has these dimensions
   .classed("x-axis", true)
   //DL makes the class of this thing equal to x-axis
   .call(d3.axisBottom(xScale))
   //DL ok so this is the key part, the anatomy of the object on the inspector page has a bunch of stuff like Gs with class=tick etc this must be a like a prepackaged tool, apply the d3.axisbottom to an object, give it an xscale and it templates in those objects
     .append("text")
       .attr("text-anchor", "center")
       .attr("fill", "black")
       .attr("font-size", "1.25em")
       .attr("x", (width / 2))
       .attr("y", 40)
       .text("Election Year")
       //DL this is the bottom axis label, every attr is declaring "this is the css for this item and this is its value"

// 4. CREATE Y AXIS *******************************
 const yScale = d3
   .scaleLinear()
   //.domain([0, d3.max(data, d => +d.p_share_us)])
   .domain([0, 20])
   //DL two options for the domain when both uncommented the second one wins. Ok so the domain is the actual numbers that are on the scale
   .range([height, 0])
   //DL the range is like the actual width of what it maps onto

 const yAxis = chart
   .append("g")
   .attr("transform", `translate(0, 0)`)
   .classed("y-axis", true)
   .call(
     d3.axisLeft(yScale)
       .tickValues([0, 5, 10, 15, 20])
       //DL self explanatory, these are the increments of the ticks, havent figured out why 5 and 15 dont show up as numbers
       .tickFormat(d => d % 10 === 0 ? d : "")
       //DL so if the d is divisible by 10 with no remainders i.e. equals zero then the tick number is displayed, if not then its blank. WHAT A CANDY ASS WAY TO SAY COUNT BY 10s!!!
   )
     .append("text")
       .attr("text-anchor", "start")
       .attr("fill", "black")
       .attr("font-size", "1.25em")
       .attr("x", -20)
       .attr("y", -10)
       //DL position
       .text("Percent of popular vote to 3rd Party")
       //DL actual text
       //DL vertical axis label

// 5. DRAW DATA    *******************************
 const mdBars = chart.selectAll(".bar")
 //DL declares the first name bar
   .data(data)
   //DL brings the data in
   .join("rect")
   //DL creates rectangles out of each row
   .classed("mdBar", true)
   //gives the element an html class
   .attr("x", d => xScale(+d.election))
   //DL defines the x attribute of the barchart element. xScale is getting the value from election column
   .attr("y", d => yScale(+d.p_share_md))
   .attr("width", xScale.bandwidth() / 2)
   //DL they share a bandwidth
   .attr("height", d => height - yScale(+d.p_share_md))
   //DL this is the whole height minus the yscale, the height of the share value. 
   .attr("fill", mdColor)
   //DL we established an mdColor early
   .attr("opacity", 0.7)
   .attr("id", d => `mdBar-${d.election}`)
   //DL establishes the id of each rect as the text value of the d.election

 const usBars = chart.selectAll(".bar2")
   .data(data)
   .join("rect")
   .classed("usBar", true)
   .attr("x", d => xScale(+d.election) + xScale.bandwidth() / 2)
   .attr("y", d => yScale(+d.p_share_us))
   .attr("width", xScale.bandwidth() / 2)
   .attr("height", d => height - yScale(+d.p_share_us))
   .attr("fill", usColor)
   .attr("opacity", 0.7)
   .attr("id", d => `usBar-${d.election}`)

// 6. ADD INTERACTIVITY  *******************************
// let tooltipData = null
// function filterTooltipData(d, barType) {
//   const election = +d.election
//   const vote_share = barType === "mdBar" ? +d.p_share_md : +d.p_share_us
//   const geography = barType === "mdBar" ? "Maryland" : "United States"
//   const color = barType === "mdBar" ? mdColor : usColor
//   tooltipData = {
//     election: election,
//     vote_share: vote_share,
//     geography: geography,
//     color: color
//   }
// }

// function positionTooltip(event) {
//   const [x, y] = d3.pointer(event)
//   tooltip
//     .style("left", `${x + margin.left}px`)
//     .style("top", `${y}px`)
// }

// const tooltip = d3.select("#tooltip")
//   .data([tooltipData])
//   .style("position", "absolute")
//   .style("background", "rgb(255, 255, 255)")
//   .style("color", "black")
//   .style("z-index", "10")
//   .style("display", "none")
//   .style("padding", "8px")
//   .style("border", "1px solid #939393")
//   .style("drop-shadow", "0 6px 24px rgba(20, 27, 59, 0.79)")

// d3.selectAll([...mdBars.nodes(), ...usBars.nodes()])
//   .attr("cursor", "pointer")
//   .on("mouseover", function(event, d) {
//     const targetBar = d3.select(this)
//     const targetBarType = targetBar.attr("class")

//     filterTooltipData(d, targetBarType)
//     tooltip
//       .style("display", "block")
//       .html(`
//         <strong style="color: ${tooltipData.color}; font-weight: bold;">${tooltipData.geography}</strong>
//         <br>
//         Election: ${tooltipData.election}
//         <br>
//         Vote Share: ${tooltipData.vote_share}%
//       `)

//     positionTooltip(event)

//     targetBar.attr("opacity", 1)
//   })
//   .on("mousemove", function(event) {
//     positionTooltip(event)
//   })
//   .on("mouseout", function(event, d) {
//     d3.select(this)
//       .attr("opacity", 0.7)
//     tooltip.style("display", "none")
//   })

// 7. ANNOTATIONS   *******************************
// Based on this custom annotations library: https://d3-annotation.susielu.com/
// const annotations = [
//   {
//     note: {
//       title: "Ross Perot",
//       label: "won over 14% of the Maryland vote as an independent candidate in 1992.",
//       wrap: 400,  // size

//     },
//     connector: {
//       end: "none",        
//       type: "line",       
//       points: 1,           
//       lineType : "horizontal"
//     },
//     color: mdColor,
//     x: xScale(1992) + xScale.bandwidth() / 2,
//     y: yScale(data[0].p_share_md),
//     dy: 0,
//     dx: 100
//   }
// ]
  
// const makeAnnotations = annotation()
//   .annotations(annotations)
    
// chart.append("g")
//   .call(makeAnnotations)
//   .attr("z-index", "-1")

// 8. LEGEND  *******************************
// const legend = svg.append("g")
//   .classed("legend", true)
//   .attr("transform", `translate(0, 0)`)

// legend.append("rect")
//   .attr("x", 0)
//   .attr("y", 0)
//   .attr("width", 15)
//   .attr("height", 15)
//   .attr("fill", mdColor)

// legend.append("text")
//   .attr("x", 25)
//   .attr("y", 12)
//   .text("Maryland")

// legend.append("rect")
//   .attr("x", 110)
//   .attr("y", 0)
//   .attr("width", 15)
//   .attr("height", 15)
//   .attr("fill", usColor)

// legend.append("text")
//   .attr("x", 135)
//   .attr("y", 12)
//   .text("United States")