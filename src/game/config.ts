// Coordinates are logical pixels. Times are seconds. Positive Y points down.
export const config = {
  width:390, height:760, floor:708,
  step:1/120, // Two simulation ticks per frame at 60 Hz.
  maxFrame:0.15, // Drop long stalls so the player can react.
  x:98, startY:347, bob:8, bobRate:3,
  gravity:1120, thrust:345, maxFall:510,
  speed:176, maxSpeed:268, // pixels per second
  gap:235, minGap:167, // opening height
  capScore:60, // Linear ramp. Higher means a gentler game.
  rampEvery:150, rampLength:50, rampGain:32, rampDecay:.7, // smaller boosts approach a safe limit
  showerAt:60, firstShower:20, minShower:10, maxShower:50, // inclusive dodge counts
  dropRadius:17, dropInterval:1.125,
  showerEvery:100, showerJitter:15, // after 60, roll once around 160, 260, 360...
  flightTime:1.5625, aimSpread:115, minAim:70, maxAim:640,
  soundCooldown:.32, // seconds between ordinary sounds, never limits flaps
  firstX:435, spacing:268, // One pair and one bean per interval.
  minCenter:190, maxCenter:485, maxJump:96, // limit adjacent height changes
  beanOffset:22, goldChance:0.105, regular:2, golden:5, clear:1,
  // Collision radii and insets leave room for near misses.
  head:21, body:13, bodyX:-20, bodyY:8, headX:9,
  paperHalf:29, rollHalf:36, rollHeight:48, jetHalf:23,
  toiletHalf:40, toiletHeight:82, inset:4, pickup:41,
  squeeze:0.5, puffCount:10, puffTime:0.62
}
