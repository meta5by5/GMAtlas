// dungeonThemes.js — what a Dungeon Crawl floor is FOR (direct request,
// 2026-12-07). A map can have a theme. Each floor of a themed dungeon rolls one
// of the theme's floor purposes (domain/dungeonCrawls.js rollDungeonFloorPlan):
//
//  - `purpose`: the floor's main job, in one line.
//  - `rooms`: the rooms that job needs, as [room tile key, name, what it's for].
//    The tile keys are room tiles from data/dungeonCrawlTiles.js
//    (DUNGEON_ROOM_ARCHETYPES). A themed floor deals these more often.
//  - `rules`: two or three rules of thumb that follow from the job.
//  - `major`: who rules the floor (one is rolled), as [name, what they want].
//  - `supporting`: creatures that live off the major denizen or each other,
//    as [name, how they fit in]. Three are rolled per floor.
//
// `pack` is the tile set that suits the theme best (offered first, never
// forced). `shapes` are the general room tiles (sizes and styles) that fit.
// Content, not code: our own wording, any fantasy ruleset.

export const DUNGEON_THEMES = [
  {
    key: 'mine', label: 'Abandoned Mine', pack: 'cavern',
    shapes: ['long-gallery', 'terraced-hall', 'small-room', 'adjoining-rooms'],
    floors: [
      {
        key: 'ore-works', label: 'The Ore Works', purpose: 'Dig ore out of the rock and haul it up.',
        rooms: [
          ['mine-works', 'Ore Face', 'The main dig: fresh ore, rails and a hauling shaft.'],
          ['storeroom', 'Tool Store', 'Picks, rope, lamp oil and blasting powder.'],
          ['barracks', "Miners' Bunks", 'Where the diggers sleep between shifts.'],
          ['cistern', 'Sump', 'Water that seeps in collects here and is bailed out.'],
        ],
        rules: [
          'Cart rails link the rooms. A loaded cart pushed downhill hits like a ram (1d6, hits on 4+).',
          'Loose tunnels: a loud noise causes a cave-in on a 1 in 6, blocking one passage.',
          'Bad air in dead ends: an open flame there catches fire on a 1-2 in 6.',
        ],
        major: [
          ['Rust Wyrm', 'A burrowing serpent that eats iron ore, and the rails with it.'],
          ['Ogre Foreman', 'Keeps captured diggers working, and keeps the best ore.'],
        ],
        supporting: [
          ['Kobold diggers', 'Dig fresh ore that draws the major denizen away from their own warren.'],
          ['Rust beetles', 'Eat the metal scraps the major denizen leaves behind.'],
          ['Cave rats', "Eat the miners' scraps, and scatter when danger comes, which warns everyone."],
          ['Goblin haulers', 'Haul ore up for the major denizen in return for being left alone.'],
        ],
      },
      {
        key: 'smelting', label: 'The Smelting Floor', purpose: 'Melt the ore into metal bars.',
        rooms: [
          ['forge', 'Smelter', 'Furnaces melt ore into bars; slag runs off into a pit.'],
          ['mine-works', 'Ore Chutes', 'Ore tipped down from the dig above lands here.'],
          ['storeroom', 'Bar Store', 'Stacked metal bars, locked up.'],
          ['kitchen', "Stokers' Mess", 'Where the furnace crew eats and rests.'],
        ],
        rules: [
          'Furnace heat: each round in a forge room without water costs 1 hit point.',
          'Molten runoff: crossing a slag channel needs a Dexterity check or takes 1d6 fire damage.',
          'Working the bellows makes the furnaces roar, covering all other noise for 10 minutes.',
        ],
        major: [
          ['Fire Giant Smith', 'Wants the best metal for weapons for a coming war.'],
          ['Salamander Overseer', 'Feeds on the furnace heat and drives the crew without rest.'],
        ],
        supporting: [
          ['Fire beetles', 'Their glowing glands light the forge; they eat the slag.'],
          ['Dwarf captives', 'Stoke the furnaces to stay alive.'],
          ['Smoke mephits', 'Born from the furnace smoke; live in the chimneys.'],
          ['Kobold bellows crew', "Work the bellows and eat the major denizen's leftovers."],
        ],
      },
    ],
  },
  {
    key: 'crypt', label: 'Crypt', pack: 'dungeon',
    shapes: ['long-gallery', 'small-room', 'room-suite', 'round-chamber'],
    floors: [
      {
        key: 'burial', label: 'The Burial Halls', purpose: 'Lay the dead to rest, and keep them there.',
        rooms: [
          ['tomb-vault', "Founder's Tomb", 'The first and greatest of the dead lies here.'],
          ['ossuary', 'Bone Hall', 'Older bones, moved here to make room.'],
          ['prep-room', 'Embalming Room', 'Where bodies are washed, wrapped and blessed.'],
          ['altar-room', 'Funeral Chapel', 'An altar for last rites.'],
        ],
        rules: [
          "Holy ground: the undead can't enter the chapel unless its altar has been defiled.",
          'Opening a sealed coffin wakes what is inside on a 1-3 in 6.',
          'Disturbing bones raises choking grave dust (Constitution check or lose the next turn coughing).',
        ],
        major: [
          ['Wight Lord', "The crypt's first knight, risen, and still guarding the founder."],
          ['Mummy Priest', 'Wants the living to serve the old rites again.'],
        ],
        supporting: [
          ['Skeleton guards', 'Raised and ruled by the major denizen.'],
          ['Ghouls', "Eat the newly dead; they leave the major denizen's tomb alone."],
          ['Carrion crawlers', 'Clean up the bones the ghouls leave.'],
          ['Grave robbers', 'Pay the ghouls in corpses for a safe way through.'],
        ],
      },
      {
        key: 'deep-crypt', label: 'The Deep Crypt', purpose: 'Hold the dangerous dead apart from the rest.',
        rooms: [
          ['prison', 'Sealed Cells', 'Barred niches for dead that would not lie still.'],
          ['tomb-vault', 'Warded Tomb', 'A tomb chained shut and covered in warding signs.'],
          ['library', 'Book of the Dead', 'Records of who lies where, and why.'],
          ['ossuary', 'Bone Wall', 'A wall of skulls that watches the stair.'],
        ],
        rules: [
          'Warding signs: breaking one frees whatever it held (roll an encounter at once).',
          'Cold: every hour down here, make a Constitution check or lose 1 hit point.',
          'Whispers: anyone alone hears their name; a Wisdom check stops them following it.',
        ],
        major: [
          ['Lich in Waiting', 'A dead wizard who needs one last soul to rise.'],
          ['Banshee', 'Grieves the family buried here, and hates anyone living.'],
        ],
        supporting: [
          ['Shadows', "Feed on the warmth of the living and serve the major denizen's will."],
          ['Zombies', 'Shamble where they were left; they attack anything warm.'],
          ['Crypt spiders', 'Spin webs across the cells and eat what the shadows drain.'],
          ['A trapped priest', 'Came to fix the wards; will help anyone who frees them.'],
        ],
      },
    ],
  },
  {
    key: 'cult-temple', label: 'Cultist Temple', pack: 'dungeon',
    shapes: ['round-chamber', 'balcony-hall', 'room-suite', 'long-gallery'],
    floors: [
      {
        key: 'ritual', label: 'The Rite', purpose: 'Get ready for, and carry out, the great sacrifice.',
        rooms: [
          ['prep-room', 'Robing Room', 'Cultists wash, robe and paint themselves before the rite.'],
          ['altar-room', 'Sacrifice Altar', 'Where the offering will die.'],
          ['prison', 'Holding Cells', 'The offerings are kept here until the rite.'],
          ['library', 'Forbidden Library', 'The words of the rite, and worse.'],
        ],
        rules: [
          'The rite happens in 1d6+2 hours. Each alarm raised brings it 1 hour closer.',
          "Blood channels: the altar's runoff leaves a trail that leads straight to it.",
          'While the chanting goes on, spells cast near the altar are at a disadvantage (or -2).',
        ],
        major: [
          ['High Priest of the Hungering Star', 'Wants the rite done to gain a god’s favor.'],
          ['Demon Bound in the Altar', 'Wants the last offering, which will set it free.'],
        ],
        supporting: [
          ['Robed cultists', 'Serve the major denizen for promised power.'],
          ['Temple guards', 'Protect the rite; paid in stolen relics.'],
          ['Imps', 'Whisper to the major denizen and feed on the fear of the captives.'],
          ['Captives', 'Will help anyone who frees them.'],
        ],
      },
      {
        key: 'sanctum', label: 'The Sanctum', purpose: 'House the cult and the power it serves.',
        rooms: [
          ['barracks', 'Dormitory', 'Rows of cots for the faithful.'],
          ['kitchen', 'Dining Hall', 'Shared meals, and shared secrets.'],
          ['throne-room', "Hierophant's Seat", 'Where the cult’s leader holds court.'],
          ['storeroom', 'Offering Store', 'Gifts, stolen goods and tithes.'],
        ],
        rules: [
          'Passwords: every door guard asks for the night’s word (a Charisma check bluffs past).',
          'Bells ring for prayers every 2 hours; everyone gathers in the main hall.',
          'Holy symbols: carrying one lets you pass as a cultist from a distance.',
        ],
        major: [
          ['Hierophant', 'Rules the cult and wants it to spread to the city above.'],
          ['Fallen Angel', 'Tricked into serving; wants out, and will bargain.'],
        ],
        supporting: [
          ['Cult fanatics', 'Will die for the major denizen.'],
          ['Hired thugs', 'Here for the pay; they run when it stops.'],
          ['Hell hounds', 'Gifts from the cult’s patron; they guard the halls.'],
          ['Spies', 'Bring news from the city above in return for favors.'],
        ],
      },
    ],
  },
  {
    key: 'goblin-warren', label: 'Goblin Warren', pack: 'cavern',
    shapes: ['small-room', 'adjoining-rooms', 'room-suite', 'terraced-hall'],
    floors: [
      {
        key: 'warren', label: 'The Warren', purpose: 'Raid, hoard and breed.',
        rooms: [
          ['barracks', 'Sleeping Pits', 'Piles of furs where the raiders sleep.'],
          ['storeroom', 'Loot Pile', 'Everything stolen from the road above.'],
          ['kitchen', 'Cook-Fire Cave', 'A pot that never stops boiling.'],
          ['throne-room', "Chief's Seat", 'A throne of stolen furniture.'],
        ],
        rules: [
          'Alarm gongs: a goblin that runs away rings one, and the warren arrives in 1d4 rounds.',
          'Arrow slits in the walls let goblins shoot from cover.',
          'Narrow crawlways: Small creatures move freely; anyone bigger moves at half speed.',
        ],
        major: [
          ['Hobgoblin Warlord', 'Wants to unite the tribes and take the valley.'],
          ['Bugbear Chief', 'Wants more loot, and keeps the best for himself.'],
        ],
        supporting: [
          ['Goblin raiders', 'Raid for the major denizen and share the loot.'],
          ['Wolves', 'Guard the pits and are fed on scraps.'],
          ['Kobold slaves', 'Dig new tunnels.'],
          ['Giant rats', 'Eat the rubbish, and the goblins eat them.'],
        ],
      },
    ],
  },
  {
    key: 'wizard-lab', label: "Wizard's Laboratory", pack: 'dungeon',
    shapes: ['round-chamber', 'room-suite', 'balcony-hall', 'long-gallery'],
    floors: [
      {
        key: 'experiments', label: 'The Experiments', purpose: 'Study, experiment and keep the results.',
        rooms: [
          ['laboratory', 'Alchemy Lab', 'Benches, vats and half-finished work.'],
          ['library', 'Spell Library', 'Spellbooks and notes, some of them trapped.'],
          ['prison', 'Specimen Cages', 'Creatures kept for study.'],
          ['storeroom', 'Ingredient Store', 'Jars of rare and dangerous ingredients.'],
        ],
        rules: [
          'Magic signs on doors: an Intelligence check reads them; a misread blasts for 1d6.',
          'Unstable vats: hitting one spills it (roll on the traps table).',
          'Escaped experiments: each room has one on a 1 in 6.',
        ],
        major: [
          ['Mad Archmage', 'Wants to finish the great work, whatever it costs.'],
          ['Flesh Golem', "The wizard's masterpiece, now free and looking for its maker."],
        ],
        supporting: [
          ['Homunculi', "The wizard's eyes and hands."],
          ['Animated tools', 'Keep the lab running with no one telling them to.'],
          ['Escaped chimeras', 'Eat the caged specimens and keep away from the major denizen.'],
          ['Apprentices', 'Fetch, carry and live in fear.'],
        ],
      },
    ],
  },
  {
    key: 'cistern', label: 'Flooded Cistern', pack: 'dungeon',
    shapes: ['long-gallery', 'great-hall', 'terraced-hall', 'small-room'],
    floors: [
      {
        key: 'waterworks', label: 'The Waterworks', purpose: "Collect the city's water and drain it away.",
        rooms: [
          ['cistern', 'Great Cistern', 'A deep pool under a vaulted roof.'],
          ['storeroom', 'Sluice Controls', 'Wheels and levers that open and shut the channels.'],
          ['fungus-farm', 'Mould Beds', 'Damp walls thick with mould.'],
          ['lair', 'Nest', 'Something big sleeps in the overflow.'],
        ],
        rules: [
          'Opening a sluice floods the lower rooms in 2 rounds (Strength check or be swept 30 feet).',
          'Deep water: heavy armor sinks you; swimming needs a Strength check each round.',
          'Sound carries over water: anything in the cistern hears you coming.',
        ],
        major: [
          ['Giant Crocodile', 'Hunts anything that falls in.'],
          ['Otyugh', 'Eats the waste the water carries down.'],
        ],
        supporting: [
          ['Giant rats', "Eat what the major denizen leaves."],
          ['Swarms of bats', 'Eat the insects that breed in the damp.'],
          ['Smugglers', 'Use the tunnels, and feed the major denizen to keep it calm.'],
          ['Grey oozes', 'Keep the waterlines clean, and dissolve anything left lying there.'],
        ],
      },
    ],
  },
  {
    key: 'beast-lair', label: 'Beast Lair', pack: 'cavern',
    shapes: ['great-hall', 'terraced-hall', 'small-room', 'round-chamber'],
    floors: [
      {
        key: 'den', label: 'The Den', purpose: 'Feed and shelter a great beast and its young.',
        rooms: [
          ['lair', "Beast's Nest", 'Bones, hide and a hoard.'],
          ['cistern', 'Drinking Pool', 'Where everything here comes to drink.'],
          ['fungus-farm', 'Fungus Grove', 'Fungus fed by bat droppings.'],
          ['ossuary', 'Bone Pile', 'Where the beast drops what it has eaten.'],
        ],
        rules: [
          'Territory marks: crossing one tells the beast you are here.',
          'Echoes: any loud sound reaches the nest.',
          'The rock near the pool is slick: running there needs a Dexterity check.',
        ],
        major: [
          ['Young Dragon', 'Guards its hoard and wants it bigger.'],
          ['Owlbear Mother', 'Protects her cubs; she attacks anything near them.'],
          ['Manticore', 'Hunts for sport, and talks to its food first.'],
        ],
        supporting: [
          ['Kobold worshippers', "Tend the major denizen's hoard and lure food to it."],
          ['Stirges', "Drink the blood of the major denizen's prey."],
          ['Cave fishers', "Snatch the kobolds' scraps from the ceiling."],
          ['Bats', 'Their droppings feed the fungus grove.'],
        ],
      },
    ],
  },
  {
    key: 'dwarf-hold', label: 'Lost Dwarf Hold', pack: 'dungeon',
    shapes: ['great-hall', 'long-gallery', 'terraced-hall', 'balcony-hall'],
    floors: [
      {
        key: 'gatehouse', label: 'The Gatehouse', purpose: 'Hold the gate and arm its defenders.',
        rooms: [
          ['barracks', 'Guard Hall', 'Bunks for the gate guard.'],
          ['forge', 'Armory Forge', 'Where the guard’s weapons were made and mended.'],
          ['storeroom', 'Armory', 'Racks of old axes, shields and bolts.'],
          ['kitchen', 'Guard Mess', 'Long tables and a cold hearth.'],
        ],
        rules: [
          'The great gate needs three people at its winch to open.',
          "Warding runes: a non-dwarf touching one takes 1d6 lightning damage.",
          'Murder holes over the gate hall drop boiling oil (2d6) if anyone works them.',
        ],
        major: [
          ['Duergar Warlord', 'Took the hold and wants its lost treasure.'],
          ['Stone Giant', 'Moved in after the dwarves left; wants to be left alone.'],
        ],
        supporting: [
          ['Duergar soldiers', 'Hold the gate for the major denizen.'],
          ['Captured miners', 'Dig for the treasure, and would rather not.'],
          ['Gargoyles', 'Were carved as guards and serve whoever holds the gate.'],
          ['Cave bears', 'Kept as war beasts and fed on whatever the soldiers catch.'],
        ],
      },
      {
        key: 'kings-hall', label: "The King's Hall", purpose: 'Rule the hold and keep its treasure.',
        rooms: [
          ['throne-room', 'Throne Hall', 'The old king’s stone throne.'],
          ['tomb-vault', 'Royal Tombs', 'The kings of the hold, in stone.'],
          ['library', 'Hall of Records', 'Carved records of every debt and deal.'],
          ['storeroom', 'Treasury', 'Behind a vault door that still holds.'],
        ],
        rules: [
          'The treasury door opens only to the king’s rune-key.',
          'Speaking a lie in the throne hall makes the runes glow red.',
          'The royal tombs curse anyone who takes from them (disadvantage on saving throws until returned).',
        ],
        major: [
          ['Ghost of the Last King', 'Wants the hold back in dwarven hands.'],
          ['Duergar Usurper', 'Sits on the throne and wants it to be his by right.'],
        ],
        supporting: [
          ['Stone guardians', 'Obey whoever wears the crown.'],
          ['Duergar courtiers', 'Scheme against the major denizen and each other.'],
          ['Rust monsters', 'Drawn by the treasury; the guardians keep them out.'],
          ['A dwarf heir', 'Hiding nearby; wants help taking back the hold.'],
        ],
      },
    ],
  },
  {
    key: 'fungal-grotto', label: 'Fungal Grotto', pack: 'cavern',
    shapes: ['round-chamber', 'terraced-hall', 'small-room', 'adjoining-rooms'],
    floors: [
      {
        key: 'gardens', label: 'The Spore Gardens', purpose: 'Grow the fungus that feeds the deep places.',
        rooms: [
          ['fungus-farm', 'Spore Beds', 'Rows of giant mushrooms.'],
          ['cistern', 'Still Pool', 'Water for the beds, thick with spores.'],
          ['lair', 'Rotting Heart', 'Where the oldest fungus grows from the dead.'],
          ['storeroom', 'Harvest Store', 'Dried fungus, stacked for trade.'],
        ],
        rules: [
          'Spore clouds: a hard step on a mushroom releases spores (Constitution check or be confused for 1 round).',
          'Glowing fungus lights every room dimly.',
          'Myconids speak by spores: anyone who breathes them can understand them for an hour.',
        ],
        major: [
          ['Myconid Sovereign', 'Wants the garden to spread, slowly, to the surface.'],
          ['Fungal Hulk', 'A dead giant the fungus took over; it guards the beds.'],
        ],
        supporting: [
          ['Myconid sprouts', 'Tend the beds and share one mind with the major denizen.'],
          ['Violet fungi', 'Grow along the paths and lash anyone who strays.'],
          ['Grimlocks', 'Trade meat for fungus, and are allowed to stay.'],
          ['Deep gnomes', 'Come to buy dried fungus; they know the ways out.'],
        ],
      },
    ],
  },
];

export function findDungeonTheme(key) {
  return DUNGEON_THEMES.find((t) => t.key === key) || null;
}
