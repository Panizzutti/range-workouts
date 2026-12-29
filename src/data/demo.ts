import type {Exercise} from './types'
export const demo:Exercise[]=[{
 id:'example-reach',name:'Overhead reach',kind:'dynamic',position:'standing',primary:['shoulders'],secondary:['lats'],contacts:['feet'],gear:[],level:1,rarity:1,seconds:30,unilateral:true,
 setup:'Stand tall with your feet under your hips and knees unlocked.',move:'Sweep one arm forward, then up as far as feels easy. Lower it slowly along the same path.',
 breathe:'Inhale as the hand rises and exhale as it comes down.',avoid:'Keep your lower ribs quiet. Stop before your shoulder pinches.',easier:'Reach only to shoulder height or use a chair for balance.',
 poses:[{}, {arm:[[.1,0,1],[-.12,-1,0]],elbow:[[0,.1,1],[-.04,-1,.1]]},{arm:[[.13,1,.12],[-.12,-1,0]],elbow:[[0,1,.18],[-.04,-1,.1]]}]
}]
