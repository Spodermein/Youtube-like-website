// LikeDislikeChart.js

// Imports
import React, { useEffect } from 'react';
import * as d3 from 'd3'; // D3 for drawing the pie chart

// LikeDislikeChart renders a pie chart showing the ratio of likes to dislikes
const LikeDislikeChart = ({ likes, dislikes }) => {
    // Hooks and Effects
    useEffect(() => {
        const total = likes + dislikes;

        // Data for the pie chart
        const data = [
            { label: 'Like', value: likes },
            { label: 'Dislike', value: dislikes }
        ];

        // Clear any previous SVG content
        d3.select('#like-dislike-chart').selectAll('*').remove();

        // Chart dimensions and radius
        const width = 150;
        const height = 150;
        const radius = Math.min(width, height) / 2;

        // Create SVG element and center group
        const svg = d3.select('#like-dislike-chart')
            .append('svg')
            .attr('width', width)
            .attr('height', height)
            .append('g')
            .attr('transform', `translate(${width / 2}, ${height / 2})`);

        // Color scale for segments    
        const color = d3.scaleOrdinal()
            .domain(data.map(d => d.label))
            .range(['#4CAF50', '#F44336']); // green for like, red for dislike

        // Create pie and arc generator    
        const pie = d3.pie().value(d => d.value);
        const arc = d3.arc().innerRadius(radius * 0.5).outerRadius(radius * 0.9);

        // Tooltip setup
        const tooltip = d3.select('body')
            .append('div')
            .attr('id', 'tooltip')
            .style('position', 'absolute')
            .style('background', '#fff')
            .style('padding', '6px 10px')
            .style('border', '1px solid #ccc')
            .style('border-radius', '4px')
            .style('font-size', '13px')
            .style('pointer-events', 'none')
            .style('visibility', 'hidden')
            .style('z-index', 1000);

        // Draw chart    
        svg.selectAll('path')
            .data(pie(data))
            .enter()
            .append('path')
            .attr('d', arc)
            .attr('fill', d => color(d.data.label))
            .attr('stroke', 'white')
            .style('stroke-width', '2px')
            .on('mouseover', function (event, d) {
                const percent = total > 0 ? Math.round((d.data.value / total) * 100) : 0;
                tooltip
                    .html(`${d.data.label}: ${percent}%, ${d.data.value} out of ${total} users`)
                    .style('visibility', 'visible');
            })
            .on('mousemove', event => {
                tooltip
                    .style('top', (event.pageY - 40) + 'px')
                    .style('left', (event.pageX + 10) + 'px');
            })
            .on('mouseout', () => {
                tooltip.style('visibility', 'hidden');
            });

        svg.append('text')
            .text(total > 0 ? `${Math.round((likes / total) * 100)}%` : '0%')
            .attr('text-anchor', 'middle')
            .attr('dy', '0.35em')
            .style('font-size', '14px')
            .style('font-weight', 'bold')
            .style('fill', '#333');

        // Cleanup function to remove tooltip on unmount
        return () => {
            tooltip.remove();
        };
    }, [likes, dislikes]); // Re-run if likes or dislikes change

    return (
        <div id="like-dislike-chart" style={{ marginTop: '30px', position: 'center' }}></div>
    );
};

export default LikeDislikeChart;