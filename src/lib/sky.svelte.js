// shared state between the page-wide sky, the ship cursor and the pages that use them
export const sky = $state({
	zoom: 0, // 0..1, how far the solar system has opened
	warp: 0, // 0..1, a warp jump in progress
	ship: false, // pages that want the spaceship cursor and warp set this
	camX: 0, // how far the camera has drifted, in px; the stars follow at their own depths
	camY: 0,
	flood: null, // a css colour while a landing is covering the screen
	landing: false,
	dive: 0, // 0..1, how hard the stars stream past during a planet landing
	bhX: 0, // the hidden black hole, in viewport px
	bhY: 0,
	bhScale: 1, // the black hole grows and shrinks with the zoom
	zlevel: 1, // current zoom of the solar system
	galX: 0, // the galaxy core on screen
	galY: 0,
	galScale: 0, // galaxy radius in px
	galA: 0, // 0..1, how much of the galaxy is showing
	lite: false, // set when the machine is struggling: fewer extras, slower redraws
	originX: 0, // screen position of the solar system's centre, so space objects can be anchored to it
	originY: 0,
	originOn: false,
	covered: false, // the full map is open, so the sky behind it can rest
	bhOn: 0 // 0..1, how present it is (0 until the full system is open)
});
