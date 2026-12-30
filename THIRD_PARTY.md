# Sources and acknowledgments

* The training figure is a custom adaptation of the [MakeHuman hm08 mesh and weights](https://github.com/makehumancommunity/makehuman/tree/master/makehuman/data). The original base.obj, default_weights.mhw and default.mhskel are marked CC0. Range retains the garment, hand topology and rig weights, with a custom faceless head, articulated panels and studio lighting. The 22 muscle regions illustrate approximate positions on the suit. Credit to Data Collection AB, Joel Palmius and Jonas Hauquier. To regenerate the clothed training mesh, place those three files together and run `python scripts/coach-mesh.py /path/to/inputs public/coach.mesh` with NumPy installed.
* Interactive muscle silhouettes use front and back path data adapted from [react-native-body-highlighter](https://www.npmjs.com/package/react-native-body-highlighter) 3.2.0, copyright 2022 ELABBASSI Hicham. See [the MIT license](licenses/body-map.txt).
* Local typography uses Manrope and Barlow Condensed, distributed by Fontsource. The icon set is Lucide and the renderer is Three.js. See [licenses](licenses).
* Range's routine photographs are generated illustrations of fictional adult athletes. The instructional demos are 3D animations created with the rig and keyframes in this repository.

The movement collection is authored for this project. Rarity levels are editorial estimates. Exercise information is general fitness education. Ask a qualified clinician for individual medical guidance.
