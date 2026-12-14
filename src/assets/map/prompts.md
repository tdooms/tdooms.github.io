# Island artwork

The seven cutouts share a 1280 × 1600 coordinate system with the boat and cable in `src/components/Coast.astro`. Use ImageGen with a transparent background. Export as AVIF at quality 63, preserving alpha. Check row boundaries in `src/lib/coast.ts`, the waterline, the mill hub, both lift terminals and the bicycle in light and dark modes.

## What the details mean

The archipelago follows scientific interests. Antwerp is the one real place at the start. A viewer should be able to enjoy the whole coast on a first visit, then recognise a small detail after reading an article. Keep the landmarks part of the scenery. Give them a place to stand, a shadow or a reflection, and the same haze as the island. Leave room for the reader to discover them.

| Island         | What to preserve                                                                                                                                                                                                                                                                                                          |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Spawn Point    | Antwerp’s Cathedral of Our Lady and the stepped gables are home. The cathedral also anchors the masthead. Building cities and houses in games came before writing code. Keep the snowy backdrop and let the birds leave the town.                                                                                         |
| Foundry Bay    | The mill is a working mechanism for the chapter about making things. The axle stays dry. The paddles dip into the stream at the bottom.                                                                                                                                                                                   |
| Gradient Pass  | Water drops in steps. The spray belongs at the ledges and the red kayak rests on the bank. Resist filling every learning topic with another object.                                                                                                                                                                       |
| Bilinear Peaks | The small moving cabin is part of the lift. Keep the grip on the cable and the cabin smaller than its stations. The observatory, sharp snowy ridge and orange light set the level of detail for the other islands.                                                                                                        |
| Manifold Arch  | The kingfisher on the Compositional interpretability cover is assembled from pieces. Here it comes to life, dives through the opening and leaves one ripple at the point of contact. The arch must stay open.                                                                                                             |
| Helix Grove    | The two twisting trunks evoke genetics. The leaves trace opposite sides of a helix. The field station has a small touring bike because Thomas loves cycling. Keep the bike clear of the two orange canoes at the landing, one for each river in Covariance pooling.                                                       |
| Cape Sentinel  | The lighthouse watches the same boat that has carried the reader through the story. The beam pivots at the lantern and follows the boat on the last approach. This echoes the red paper sailboat on the Monitoring Kimi K3.1 cover. The glass bell jar on the right shelters the curled fern from Biosecurity monitoring. |

The sailboat, birds, gondola, leaves, wheel, kingfisher and light belong to the SVG and scroll logic. Keep them out of the painted sheets. The chart stays still as the reader scrolls. Keep the boat at rest in the archives and respect reduced motion. Day and night share one coastline. Only the light, the sun and the moon change.

On the covers, preserve the slender bridge in **Bazinga emdash**. Its single horizontal stroke is the punctuation joke. The tiny walker and folded birds give it scale. Keep it out of the compact timeline row. The heart sprouting into a tree is the central image of **Interpretability and the body**. Both ideas should survive a change in rendering style.

### Still details

The cover stays still wherever it appears. On the map, a landmark can simply sit where it belongs. Keep it small, with a contact shadow, the island’s light and no separate interaction.

- **Bilinear autoencoders** has a birch Möbius strip on the beach west of Manifold Arch. Preserve the twist, the slatted face and the gap through its centre. Leave the opening in the rock free for the bird.
- **Simple stories** has a folded fox on the rock below the first pine at Gradient Pass. Keep its white tail tip clear of the spray. Leave the rest of the bank to the kayak.

### The kingfisher study

The three detached feathers ask whether understanding each part is enough to explain a dive. Preserve the reader's chance to notice this connection on their own.

- Keep the orange breast, long bill, pale cheek and teal wing recognisable at map scale. The reeds frame the bird. The empty space at right belongs to the feathers.
- Leave the three feathers suspended on the timeline, in the archive and on the paper. Only the bird at Manifold Arch moves. Keep the same still composition in both themes.
- Keep the empty wing socket and space on the right of the 950 × 570 plates. `Kingfisher.astro` places the same static `src/assets/feathers.svg` over both. Check the spacing at thumbnail size after repainting.
- `Coast.astro` clips the flight to the rock and pines. In `journey.ts`, the bird's bill touches the surface at (304, 237.5) in the 620 × 291 inlet. If the pose or trajectory changes, locate the bill's lowest point again before moving the single ring. Check one approach, a pause at the arch and a departure in both directions. The reader can stop scrolling without freezing the bird.
- For another island, start with the work's actual question. Look for a physical detail that belongs in the scene. Leave it at rest.

## Daylight style

Use the previous sheets as references for the silhouettes. Paint a Scandinavian screen print with layered wilderness silhouettes, pastel apricot and coral sunlit planes, honey gold, ivory snow, misty eucalyptus layers and petrol teal spruce shadows. Use broad areas of flat ink with natural contours, atmospheric depth and no outlines. Retain architectural details and individual pine branches. Keep the gaps transparent. Only a few strokes of reflected light below each shoreline. No sky, labels, boat, cables or gondola.

## Headlands

Three separate horizontal cutouts on a 1024 × 1536 transparent sprite sheet. Leave gaps across the sheet at y=522 and y=1056.

1. Spawn Point. Antwerp’s Cathedral of Our Lady rising over small stepped Flemish gables, backed by a band of firs and snowy mountains.
2. Bilinear Peaks. A high snowy alpine ridgeline, intricate shadow facets on the snow and a small golden observatory on the right, above the firs.
3. Manifold Arch. A wooded headland of orange sandstone with a natural arch, a tiny sea stack and a crescent beach. Leave the arch opening transparent.

## Banks

Use the finished daylight headlands as a palette reference. Make four separate full-width cutouts on an 887 × 1774 transparent sheet with clear gaps at y=500, 903 and 1370. Avoid snow and mountains here.

Top row Foundry Bay: a beautiful secluded old Flemish stepped-gable red brick WATERMILL with a single prominent golden oak paddle wheel seen almost face-on, at the waterline surrounded by slender pine trees and yellow autumn hardwoods. Lower rocks on the left. A short square brick chimney. An undershot wheel with a dry axle and open spokes. The current passes underneath, with a tiny splash where the bottom paddles enter the water. No smoke.

2nd row Gradient Pass: narrow bright milky jade waterfalls cascading down a flight of three distinct sandstone ledges on the LEFT into a placid pool edged by a low windswept pine forest on the right. A tiny vivid red kayak pulled up on the right shore. No buildings.

3rd row Helix Grove: Wind sheltered ancient temperate forest. One very special tree, a beautiful enormous mature copper-barked tree with twin curving trunks gracefully twisting around one another like a natural helix with some open space between them. Its broad spreading asymmetric golden autumn canopy catches the afternoon light. Low lush green mossy rocks with delicate ferns on a flat islet, dark tall slender redwood trees behind. A tiny dark timber field station nestled under its branches. Lean a small touring bicycle with petrol tyres and a muted copper frame against the right of the porch, gently shaded by the ferns. Keep it about 6% of the island width. NOT a glasshouse. Poetic and plausible.

4th row Cape Sentinel: a small simple white OCTAGONAL lighthouse with terracotta lantern roof, lit amber lantern but no beam, on slim jagged tilted slate skerries that taper into open water to the RIGHT. A single wind-sculpted coastal pine bent almost horizontal by the wind on its LEFT, a small flock of three dark seabirds wheeling next to it. Strong elegant negative space. No background land behind this rocky islet, no mountains.

## Night versions

Use each finished daylight sheet as the reference and preserve the exact silhouettes, landmarks and gaps. Recolour as a Scandinavian midsummer night with ink-green forests, blue emerald layers of distant mist, mint edges on snowy ridges and firefly gold windows and reflections. Light the waterfall and the twisting tree with soft turquoise moonlight. Keep the tiny red kayak and the warm lantern. No outer glow or background fill.
