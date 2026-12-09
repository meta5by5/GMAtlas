// placeDetails.js — which details a Location shows and rolls, by its place
// kind, and what a site's theme rolls for them (direct request, 2026-12-08;
// design/adr/place-details-and-site-themes.md).
//
// A room shows room details, a floor shows floor details, a site shows site
// details. Each field lists the place kinds it fits (`kinds`, '' meaning a
// Location with no place kind set) and, if it only fits some genres, those
// (`genres`). The entity record and its wiki page both read this list, so
// the two always agree.
//
// Themes are the Dungeon Crawl themes (data/dungeonThemes.js). For each one,
// SITE_THEME_DETAILS gives what its rooms look, smell and sound like, room
// features, scatter (small things lying about), treasure and story hooks.
// A place with no theme rolls from GENERIC_PLACE_DETAILS instead. Content,
// not code: our own wording, any fantasy ruleset.

const ANY = ['', 'region', 'hex', 'site', 'building', 'floor', 'dungeon', 'level', 'room', 'other'];
const OPEN = ['', 'region', 'hex', 'other'];
const SITES = ['site', 'dungeon', 'building'];
const FLOORS = ['level', 'floor'];

/** Every place detail, in the order the record and the page show them.
 *  `roll`: how the field is rolled ('theme' from the site theme, 'sense'
 *  from the theme or the Location Themes tables, 'fantasy' from the
 *  fantasy settlement tables, null for not rolled here). */
export const PLACE_DETAIL_FIELDS = [
  { key: 'siteTheme', label: 'Theme', kinds: SITES, roll: 'theme' },
  { key: 'floorPurpose', label: 'What this floor is for', kinds: FLOORS, roll: 'theme' },
  { key: 'floorRuler', label: 'Who rules it', kinds: FLOORS, roll: 'theme' },
  { key: 'roomPurpose', label: 'What this room is for', kinds: ['room'], roll: 'theme' },
  { key: 'roomFeature', label: 'Feature', kinds: ['room'], roll: 'theme' },
  { key: 'roomScatter', label: 'Scatter', kinds: ['room'], roll: 'theme' },
  { key: 'roomTreasure', label: 'Treasure', kinds: ['room'], roll: 'theme' },
  { key: 'sights', label: 'Sights', kinds: ANY, roll: 'sense' },
  { key: 'smells', label: 'Smells', kinds: ANY, roll: 'sense' },
  { key: 'sounds', label: 'Sounds', kinds: ANY, roll: 'sense' },
  { key: 'storyHook', label: 'Story hook', kinds: [...SITES, ...FLOORS, 'room'], roll: 'theme' },
  { key: 'settlementType', label: 'Settlement type', kinds: [...OPEN, 'site'], genres: ['fantasy'], roll: 'fantasy' },
  { key: 'notableFeature', label: 'First look', kinds: [...OPEN, 'site'], genres: ['fantasy'], roll: 'fantasy' },
  { key: 'authority', label: 'Authority', kinds: [...OPEN, 'site'], genres: ['fantasy'], roll: 'fantasy' },
  { key: 'currentTrouble', label: 'Current trouble', kinds: [...OPEN, 'site'], genres: ['fantasy'], roll: 'fantasy' },
  { key: 'currentProject', label: 'Current project', kinds: [...OPEN, 'site'], genres: ['fantasy'], roll: 'fantasy' },
  { key: 'localColor', label: 'Local color', kinds: [...OPEN, 'site'], genres: ['fantasy'], roll: 'fantasy' },
  { key: 'tradeResource', label: 'Trade', kinds: [...OPEN, 'site'], genres: ['fantasy'], roll: 'fantasy' },
  { key: 'realmType', label: 'Realm', kinds: OPEN, genres: ['fantasy'], roll: 'fantasy' },
  { key: 'danger', label: 'Danger', kinds: [...OPEN, 'site', 'dungeon'], genres: ['fantasy'], roll: 'fantasy' },
  { key: 'locationStory', label: 'Regional faction activity', kinds: [...OPEN, 'site'], roll: null },
];

/** Rolled when a place has no theme. */
export const GENERIC_PLACE_DETAILS = {
  floorPurpose: ['Living quarters for whoever holds this place.', 'Storage, long forgotten.', 'A way through to somewhere more important.', 'A shrine to something old.', 'Guard posts watching the way in.'],
  floorRuler: ['A bandit chief and their crew.', 'An old guardian still following its orders.', 'A hungry beast that moved in.', 'Nobody yet. Two groups fight over it.'],
  roomPurpose: ['Guard room.', 'Store room.', 'Sleeping quarters.', 'Kitchen.', 'Shrine.', 'Workshop.', 'Prison cell.', 'Hall for meetings.'],
  roomFeature: ['A cracked pillar, ready to fall.', 'A pool of still, black water.', 'A mural of a forgotten battle.', 'A collapsed corner of the ceiling.', 'A heavy table nailed to the floor.', 'A well with no bottom in sight.'],
  roomScatter: ['Broken crates and straw.', 'Old bones, picked clean.', 'A burnt-out torch and a cold fire pit.', 'Scraps of a torn map.', 'Rusted chains on the wall.', 'Rat droppings and chewed leather.'],
  roomTreasure: ['A purse with a few silver coins.', 'A dagger with a jewelled hilt.', 'A locked box of trade goods.', 'A potion in a cracked vial.', 'Nothing of value. Someone got here first.', 'A silver ring on a skeleton’s finger.'],
  storyHook: ['Someone in town will pay well to learn what happened here.', 'A rival group is looking for this place too.', 'A map found here points somewhere deeper.', 'The last people to come here never came back.'],
};

/** Per Dungeon Crawl theme key: what its places are like. */
export const SITE_THEME_DETAILS = {
  mine: {
    sights: ['Cart rails running off into the dark.', 'Timber props bowed under the weight of rock.', 'Veins of ore glinting in the lamplight.', 'A rockfall half-blocking the tunnel.'],
    smells: ['Damp stone and lamp oil.', 'Stale air and old sweat.', 'Burnt powder from an old blast.', 'Rust and wet iron.'],
    sounds: ['Water dripping in the dark.', 'Timbers creaking overhead.', 'A distant tap-tap of a pick.', 'Small stones trickling down a shaft.'],
    roomFeature: ['A hauling winch over a deep shaft.', 'A cart stuck on the rails, still full.', 'A narrow seam worth crawling into.', 'A flooded lower tunnel.'],
    roomScatter: ['Broken picks and a split helmet.', 'Spilled ore and a torn sack.', 'A lamp with a little oil left.', 'Tally marks scratched on the wall.', 'A miner’s boot, still laced.'],
    roomTreasure: ['A sack of good ore worth 20 gp to a smith.', 'A gold nugget the size of a thumb.', 'A foreman’s strongbox of wages.', 'A rough gemstone in the rock face.', 'A dwarven-made pick, well balanced.'],
    storyHook: ['The miners dug too deep and broke into something older.', 'The mine’s owner wants the deed found, and the mine reopened.', 'Ore from here is turning up in a rival’s weapons.', 'A missing miner’s family wants to know what happened.'],
  },
  crypt: {
    sights: ['Rows of niches with wrapped bodies.', 'Carved names worn almost smooth.', 'Cobwebs thick as curtains.', 'A stone lid pushed aside from the inside.'],
    smells: ['Dust and dry bones.', 'Old incense, long burned out.', 'Something rotten under the dust.', 'Cold, still air.'],
    sounds: ['Nothing at all, which feels wrong.', 'A scrape of stone on stone.', 'A whisper that stops when you listen.', 'Your own footsteps echoing back.'],
    roomFeature: ['A sealed tomb with a warning carved on it.', 'An altar for offerings to the dead.', 'A collapsed burial niche showing a passage.', 'A statue of a mourner with real tears of lime.'],
    roomScatter: ['Withered flowers in a cracked urn.', 'A broken grave goods jar.', 'Scattered finger bones.', 'A robber’s rope and pry bar.', 'Melted candle stubs.'],
    roomTreasure: ['A burial mask of thin gold.', 'Coins placed on a corpse’s eyes.', 'A noble’s signet ring.', 'A blessed silver dagger.', 'A grave robber’s stash of stolen goods.'],
    storyHook: ['A noble family wants an ancestor’s sword back from the tomb.', 'The dead here have started to walk at night.', 'Grave robbers are selling relics in the city.', 'A priest says one tomb must never be opened.'],
  },
  'cult-temple': {
    sights: ['Strange symbols painted in dried blood.', 'Black candles in rows.', 'Robes hanging on hooks by the door.', 'A carved idol with its eyes gouged out.'],
    smells: ['Heavy, sweet incense.', 'Burnt hair and wax.', 'Old blood.', 'Strange herbs burning.'],
    sounds: ['Low chanting from somewhere below.', 'A single drum beat, over and over.', 'Bare feet on stone.', 'A bell rung once.'],
    roomFeature: ['An altar with fresh stains.', 'A pit covered by an iron grate.', 'A wall painting showing the cult’s promise.', 'A hidden door behind a curtain.'],
    roomScatter: ['Torn pages of a holy book.', 'A dropped mask.', 'Chalk circles on the floor.', 'A bowl of ashes.', 'A list of names, some crossed out.'],
    roomTreasure: ['A gold offering bowl.', 'The cult’s membership list.', 'A ritual knife with a ruby pommel.', 'Donations from the faithful: a chest of coins.', 'A scroll of a dark prayer.'],
    storyHook: ['People from the town are joining the cult, one by one.', 'The great rite happens at the next new moon.', 'A cult member wants out and will help, for a price.', 'The cult serves a power that someone powerful also serves.'],
  },
  'goblin-warren': {
    sights: ['Crude drawings of goblins winning fights.', 'Piles of stolen junk.', 'Low tunnels, too small to stand in.', 'Trophies nailed to the wall.'],
    smells: ['Unwashed goblin.', 'Rotten food.', 'Smoke from a badly built fire.', 'Animal dung.'],
    sounds: ['Squabbling and cackling.', 'Pots banging.', 'A wolf growling.', 'Lots of small feet running.'],
    roomFeature: ['A snare trap made from a stolen net.', 'A throne built of junk.', 'A pen of stolen sheep.', 'A bolt-hole too small for people.'],
    roomScatter: ['Gnawed bones.', 'A broken cart wheel.', 'Stolen laundry.', 'Spears with stone tips.', 'A child’s toy.'],
    roomTreasure: ['A merchant’s stolen strongbox.', 'Shiny junk with one real gem in it.', 'A good sword the goblins can’t lift.', 'A caravan’s lost trade goods.', 'Copper coins hoarded in a pot.'],
    storyHook: ['Goblin raids on farms have doubled this season.', 'The goblins took someone, and they are still alive.', 'A new chief has united the goblin tribes.', 'Someone is paying the goblins to raid.'],
  },
  'wizard-lab': {
    sights: ['Shelves of jars with things floating in them.', 'Scorch marks on every wall.', 'Glowing runes on the floor.', 'Notes pinned everywhere.'],
    smells: ['Sulfur and strange chemicals.', 'Burnt sugar.', 'Ozone, like after lightning.', 'Formaldehyde.'],
    sounds: ['A low magical hum.', 'Bubbling glassware.', 'Something scratching inside a cage.', 'A clock ticking backwards.'],
    roomFeature: ['A summoning circle, still active.', 'A cage with its door bent outward.', 'A mirror that shows another room.', 'A workbench with an unfinished experiment.'],
    roomScatter: ['Broken glass and spilled potion.', 'Burnt notebooks.', 'Feathers, scales and teeth in labelled jars.', 'A dead rat with two heads.', 'Chalk dust and spent candles.'],
    roomTreasure: ['A spellbook with a lock on it.', 'Three unlabelled potions.', 'A wand with a few charges left.', 'Rare spell components worth 50 gp.', 'The wizard’s journal.'],
    storyHook: ['The wizard vanished mid-experiment.', 'Something the wizard made has escaped into the countryside.', 'An apprentice wants the master’s notes before rivals get them.', 'The wizard owed a debt to something not human.'],
  },
  cistern: {
    sights: ['Black water up to the knees.', 'Arched brick tunnels.', 'Rusted sluice gates.', 'Pale fish in the water.'],
    smells: ['Stagnant water.', 'Mould and rot.', 'Sewage from the city above.', 'Wet stone.'],
    sounds: ['Rushing water somewhere ahead.', 'Echoing drips.', 'A splash, then silence.', 'Water gurgling down a drain.'],
    roomFeature: ['A sluice gate that floods the next room.', 'A walkway with rotten planks.', 'A drain big enough to crawl through.', 'An old pump wheel.'],
    roomScatter: ['Things washed down from the city: shoes, bottles, bones.', 'A sunken rowboat.', 'Slime on every surface.', 'A smuggler’s lantern.', 'Rope tied to a ring in the wall.'],
    roomTreasure: ['A smuggler’s waterproof sack.', 'Coins washed down the drains for years.', 'A lost ring stuck in the grate.', 'Contraband hidden in a dry alcove.', 'An engineer’s plans of the city’s tunnels.'],
    storyHook: ['Smugglers use the cistern to move goods under the city walls.', 'The city’s water is going bad, and no one knows why.', 'People are vanishing near the drains.', 'An old tunnel here leads under the palace.'],
  },
  'beast-lair': {
    sights: ['Claw marks deep in the rock.', 'Bones piled in a corner.', 'A nest of fur and branches.', 'Shed skin or scales.'],
    smells: ['Musk and wet fur.', 'Rotting meat.', 'Fresh blood.', 'Animal dung.'],
    sounds: ['Heavy breathing.', 'Bones crunching.', 'A low growl.', 'Young ones mewling.'],
    roomFeature: ['A narrow gap only small things can pass.', 'A ledge the beast watches from.', 'A pool where it drinks.', 'A pile of its kills.'],
    roomScatter: ['Gnawed armour.', 'Tufts of fur.', 'A hunter’s broken spear.', 'Eggshells.', 'Torn travel packs.'],
    roomTreasure: ['Gear from those it ate: a sword and a purse.', 'A hunter’s prize: the beast’s shed tooth.', 'A noble’s ring found in the bones.', 'An unhatched egg worth a fortune to the right buyer.', 'A traveller’s lost letters of credit.'],
    storyHook: ['The beast has started taking livestock, and soon people.', 'A noble wants the beast taken alive.', 'The beast is guarding something, not just hunting.', 'Hunters who went after it have not come back.'],
  },
  'dwarf-hold': {
    sights: ['Huge carved pillars.', 'Runes cut into every doorway.', 'Statues of dwarf kings.', 'Smashed defences from a last stand.'],
    smells: ['Cold forge ash.', 'Stone dust.', 'Old ale gone sour.', 'Oiled iron.'],
    sounds: ['Deep echoes that go on and on.', 'Wind through air shafts.', 'A forge hammer, far away.', 'Stone grinding on stone.'],
    roomFeature: ['A rune-locked door.', 'A forge that could still be lit.', 'A hall of records carved in stone.', 'A murder hole above the corridor.'],
    roomScatter: ['Broken axes and shields.', 'Empty ale barrels.', 'Dwarf bones in rusted mail.', 'Mining tools.', 'A cracked rune tablet.'],
    roomTreasure: ['A dwarf-forged weapon.', 'Gold bars stamped with a royal mark.', 'A key to the treasury.', 'A crown of a lost king.', 'Rune-stones that could be sold to dwarf clans.'],
    storyHook: ['Dwarf clans want their ancestral hold retaken.', 'What drove the dwarves out still lives below.', 'The hold’s treasury was never found.', 'A dwarf exile claims to be the hold’s rightful king.'],
  },
  'fungal-grotto': {
    sights: ['Glowing mushrooms as tall as a person.', 'Clouds of drifting spores.', 'Bodies grown over with fungus.', 'Purple light from the walls.'],
    smells: ['Earthy and damp.', 'Sweet rot.', 'A musty, choking smell.', 'Something like bread.'],
    sounds: ['A soft puff of spores.', 'Squelching underfoot.', 'A slow, wet creak of growing things.', 'Whispers that might be the spores.'],
    roomFeature: ['A giant mushroom that bursts when touched.', 'A pool of fungal slime.', 'A garden tended by something.', 'A ring of mushrooms no one should step in.'],
    roomScatter: ['Spore-covered bones.', 'Dropped harvesting baskets.', 'Mushroom caps cut and stacked.', 'A mouldy pack.', 'Shed myconid skin.'],
    roomTreasure: ['A rare mushroom worth 30 gp to an alchemist.', 'A healer’s satchel overgrown with moss.', 'Gems grown into the fungus.', 'A potion made from the grotto’s spores.', 'An explorer’s gear, still usable.'],
    storyHook: ['The spores are spreading to the town’s cellars.', 'An alchemist pays well for a rare grotto mushroom.', 'Something in the grotto is controlling the creatures there.', 'People who ate mushrooms from here are acting strangely.'],
  },
};
