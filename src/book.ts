/** What the book says about each outing: a longer line, the facts, what to do there, and tips. */
export type Info = { lead: string; facts: [string, string, string][]; todo: [string, string][]; tips: [string, string][] };
export const MORE: Record<string, Info> = {
 "farm": {
  "lead": "Camels, zebras, kangaroos and a giraffe on an 80-acre family farm.",
  "facts": [
   [
    "Recommended best time to go",
    "Spring",
    "Tours run January to August. Lights return in winter."
   ],
   [
    "Indoors or out",
    "Outdoors",
    "A walk of about a mile. Dress for mud."
   ],
   [
    "Cost for two adults",
    "About $32",
    "About $16 each, $14 for ages 2 to 12"
   ],
   [
    "With a toddler",
    "Great fit",
    "Feeding the animals is the main event"
   ],
   [
    "Bring more people?",
    "Yes, any size",
    "Reserve everyone on the same tour"
   ],
   [
    "Time to allow",
    "1 to 1½ hours",
    "The 2:00 Saturday tour"
   ]
  ],
  "todo": [
   [
    "Feed the animals",
    "Camels and zebras come right up to you."
   ],
   [
    "Say hi to the giraffe",
    "It’s the photo everybody wants."
   ],
   [
    "Find the odd ones",
    "Kangaroos, capybaras, emus and peacocks."
   ],
   [
    "Ride a camel",
    "January through August, by reservation only."
   ],
   [
    "Go for pumpkins",
    "Mazes and a hayride, late September through October."
   ],
   [
    "Go for the lights",
    "A Country Christmas runs Thanksgiving night to December 30."
   ]
  ],
  "tips": [
   [
    "Recommended gameplan",
    "Take the 2:00 tour, then an early dinner at Appalachian Grill in Cartersville. There’s usually a 3:00 tour too. Reserve online and confirm the time first."
   ],
   [
    "Good to know",
    "Sign the waiver online before you go."
   ]
  ]
 },
 "lake": {
  "lead": "Half a day on a pontoon, with all four houses on one boat.",
  "facts": [
   [
    "Recommended best time to go",
    "Late spring, early fall",
    "Warm water without the July crowds"
   ],
   [
    "Indoors or out",
    "Outdoors",
    "Bring sunscreen, hats and a cooler"
   ],
   [
    "Cost for two adults",
    "About $95 a house",
    "$370 for the boat, Friday to Sunday, split four ways. Gas may be extra."
   ],
   [
    "With a toddler",
    "Good, in a life jacket",
    "Georgia requires one under age 13"
   ],
   [
    "Bring more people?",
    "Up to 12 aboard",
    "For more people, rent a second boat"
   ],
   [
    "Time to allow",
    "4 hours",
    "An afternoon half day"
   ]
  ],
  "todo": [
   [
    "Cruise the lake",
    "Take it slow and see the coves."
   ],
   [
    "Pull a tube",
    "Rent one for $35. It comes with a tow line and vests."
   ],
   [
    "Drop anchor and swim",
    "Find a quiet cove. Life jackets for the kids."
   ],
   [
    "Pack a real lunch",
    "Bring a cooler. Each house takes a dish."
   ],
   [
    "Make a playlist",
    "One song from everybody."
   ],
   [
    "Take the group photo",
    "All of us, one boat."
   ]
  ],
  "tips": [
   [
    "Recommended gameplan",
    "On the water about 1:00 to 5:00, then Henry’s Louisiana Grill in Acworth. Call 770-974-2575 for afternoon times. There’s a $500 deposit. Ask about drivers and life jackets."
   ],
   [
    "Good to know",
    "You pay for gas. Cancel at least 72 hours ahead or you pay the full price."
   ]
  ]
 },
 "garden": {
  "lead": "Walk through a house full of butterflies, then 17 acres of garden.",
  "facts": [
   [
    "Recommended best time to go",
    "Early summer",
    "In 2026, butterflies ran May 19 to August 15"
   ],
   [
    "Indoors or out",
    "Outdoors",
    "Short paved paths, koi ponds, sculpture"
   ],
   [
    "Cost for two adults",
    "$26",
    "$10 garden plus $3 butterflies, each"
   ],
   [
    "With a toddler",
    "Great fit",
    "Open space and butterflies up close"
   ],
   [
    "Bring more people?",
    "Yes, any size",
    "Butterfly entry is timed, so book one slot"
   ],
   [
    "Time to allow",
    "About 2 hours",
    "Saturday, early afternoon"
   ]
  ],
  "todo": [
   [
    "Walk into the butterflies",
    "Hold still and one might land on you."
   ],
   [
    "Look for the koi",
    "Kids can spot them from the edge of the pond."
   ],
   [
    "Hunt for sculptures",
    "See who finds the most."
   ],
   [
    "See the bonsai",
    "Tiny trees, grown with a lot of patience."
   ],
   [
    "Take the woodland trail",
    "Shady, and easy to walk."
   ],
   [
    "Bring the little one back",
    "Little Sprouts is their short morning program for kids."
   ]
  ],
  "tips": [
   [
    "Recommended gameplan",
    "Garden at 1:30, butterflies at 2:00, then an early dinner at 1885 Grill in Acworth. The garden closes at 4:00, and all day Sunday and Monday."
   ],
   [
    "Good to know",
    "Last entry is 3:15. They take cards, not cash."
   ]
  ]
 },
 "putting": {
  "lead": "Mini golf that’s harder than it looks, plus pickleball and a full kitchen.",
  "facts": [
   [
    "Recommended best time to go",
    "Summer",
    "Air conditioning when it’s too hot for the park"
   ],
   [
    "Indoors or out",
    "Mostly indoors",
    "One of the nine courts is outside"
   ],
   [
    "Cost for two adults",
    "$20 for mini golf",
    "$10 each, $5 for ages 9 and under. Courts are extra."
   ],
   [
    "With a toddler",
    "Good fit",
    "21 and up after 9:00 pm Friday, Saturday"
   ],
   [
    "Bring more people?",
    "Yes, any size",
    "Private bookings are available"
   ],
   [
    "Time to allow",
    "2 to 3 hours",
    "Saturday afternoon, with dinner"
   ]
  ],
  "todo": [
   [
    "Play The Dog Leg",
    "That’s their mini golf. It’s harder than it looks."
   ],
   [
    "Rent a pickleball court",
    "There are nine. Nobody needs to be good."
   ],
   [
    "Play the free games",
    "The games in the lounge don’t cost extra."
   ],
   [
    "Run a tournament",
    "Four houses, one trophy."
   ],
   [
    "Eat there",
    "There’s a full kitchen and a bar."
   ],
   [
    "Try open play",
    "A good way to meet other players."
   ]
  ],
  "tips": [
   [
    "Recommended gameplan",
    "Pickleball, then golf, then dinner there. Reserve courts up to 7 days ahead. Golf is first come, first served."
   ],
   [
    "Good to know",
    "There’s a waiver. Sign it online before you go."
   ]
  ]
 },
 "minigolf": {
  "lead": "Two black-light courses, a haunted mansion and a jungle ruin, plus an arcade.",
  "facts": [
   [
    "Recommended best time to go",
    "Fall",
    "Go near Halloween, or save it for a rainy day"
   ],
   [
    "Indoors or out",
    "Indoors",
    "Dark and glowing"
   ],
   [
    "Cost for two adults",
    "About $22 to $38",
    "About $11 each, or $19 for both courses. Confirm first."
   ],
   [
    "With a toddler",
    "Good, but dark",
    "Spooky, with no jump scares"
   ],
   [
    "Bring more people?",
    "Yes, any size",
    "Party rooms for groups"
   ],
   [
    "Time to allow",
    "1½ to 2 hours",
    "Saturday, mid-afternoon"
   ]
  ],
  "todo": [
   [
    "Brave Whispering Pines",
    "A haunted mansion with a skeleton ballroom."
   ],
   [
    "Cross The Ruins",
    "A jungle course with some tough holes."
   ],
   [
    "Play the arcade",
    "More than 30 games, with air hockey and racing."
   ],
   [
    "Cash in your tickets",
    "There’s a prize counter."
   ],
   [
    "Try the VR pods",
    "Virtual reality movies you sit inside."
   ],
   [
    "Keep score by house",
    "Losing house buys dessert."
   ]
  ],
  "tips": [
   [
    "Recommended gameplan",
    "One course at 3:30, then the arcade, then dinner at Volcano Steak & Sushi. Closed Tuesday. Call 770-485-0252 for prices."
   ],
   [
    "Good to know",
    "It’s all black light, so wear something white."
   ]
  ]
 },
 "bowling": {
  "lead": "Bowling, a big arcade, two-story laser tag and dinner in one building.",
  "facts": [
   [
    "Recommended best time to go",
    "Winter",
    "A full day out when it’s cold or wet"
   ],
   [
    "Indoors or out",
    "Indoors",
    "You never need to go back outside"
   ],
   [
    "Cost for two adults",
    "About $25 to $60",
    "Lanes average $44 an hour for six"
   ],
   [
    "With a toddler",
    "Good fit",
    "Ask for bumpers on the lane"
   ],
   [
    "Bring more people?",
    "Yes, any size",
    "Add lanes or book a party room"
   ],
   [
    "Time to allow",
    "About 3 hours",
    "Saturday afternoon into dinner"
   ]
  ],
  "todo": [
   [
    "Bowl a few games",
    "Ask for bumpers for the little ones. There are VIP lanes too."
   ],
   [
    "Play laser tag",
    "It’s a new two-story arena. House against house?"
   ],
   [
    "Hit the arcade",
    "Everybody gets a turn to pick the game."
   ],
   [
    "Try Claw Town USA",
    "A whole area of claw machines."
   ],
   [
    "Put on a VR headset",
    "Virtual reality, for whoever’s brave."
   ],
   [
    "Stay for dinner",
    "Wings, pizza, burgers and kids’ meals."
   ]
  ],
  "tips": [
   [
    "Recommended gameplan",
    "Bowl first, then arcade and laser tag, then dinner at Coaches Corner inside. Call 678-965-5707 to get lanes together."
   ],
   [
    "Good to know",
    "Sunday nights are usually half price. Not around the holidays."
   ]
  ]
 },
 "pottery": {
  "lead": "Paint a mug, a plate or a very small handprint. They fire it for you.",
  "facts": [
   [
    "Recommended best time to go",
    "Fall",
    "Early enough to give the pieces as gifts"
   ],
   [
    "Indoors or out",
    "Indoors",
    "Walk in, sit down, take your time"
   ],
   [
    "Cost for two adults",
    "About $40 to $80",
    "Our guess from reviews. It depends on the piece."
   ],
   [
    "With a toddler",
    "Great fit",
    "All ages, with no class to keep up with"
   ],
   [
    "Bring more people?",
    "Yes, but call first",
    "Give them notice for a big group"
   ],
   [
    "Time to allow",
    "About 2 hours",
    "Saturday afternoon"
   ]
  ],
  "todo": [
   [
    "Pick your piece",
    "Choose something plain off the shelf."
   ],
   [
    "Paint it your way",
    "No class and no rush."
   ],
   [
    "Make a tiny handprint",
    "It only fits this small once."
   ],
   [
    "Make your gifts early",
    "A mug from the kids beats a store mug."
   ],
   [
    "Let them finish it",
    "They glaze it and fire it so it lasts."
   ],
   [
    "Plan a pickup",
    "It has to be fired, so someone goes back for them."
   ]
  ],
  "tips": [
   [
    "Recommended gameplan",
    "Paint until 5:30, then walk to Glover Park Kitchen. Listed hours are noon to 6:00, Thursday to Sunday. Call 678-214-5155 first."
   ],
   [
    "Good to know",
    "Seven or more people should call ahead, and that’s us."
   ]
  ]
 },
 "painting": {
  "lead": "One artist, one picture, and a wall’s worth of very different results.",
  "facts": [
   [
    "Recommended best time to go",
    "Winter",
    "The Battery is calmer outside baseball season"
   ],
   [
    "Indoors or out",
    "Indoors",
    "The bar and kitchen are in the studio"
   ],
   [
    "Cost for two adults",
    "About $70 to $100",
    "Most seats run $35 to $50"
   ],
   [
    "With a toddler",
    "Better at 5 and up",
    "All ages can come, but every guest needs a paid seat"
   ],
   [
    "Bring more people?",
    "Best at 10 or more",
    "Private class: 10 people, $100 food minimum"
   ],
   [
    "Time to allow",
    "About 2 hours",
    "A Family Day class"
   ]
  ],
  "todo": [
   [
    "Follow the artist",
    "An instructor walks you through it step by step."
   ],
   [
    "Pick the picture first",
    "Every class has one painting. Choose it on their calendar."
   ],
   [
    "Order while you paint",
    "Drinks, bites and dessert come from their bar and kitchen."
   ],
   [
    "Line them all up",
    "Same picture, nine versions. Take the photo."
   ],
   [
    "Take yours home",
    "The finished canvas is yours to keep."
   ],
   [
    "Paint your pet",
    "They run nights just for that. Bring a photo."
   ]
  ],
  "tips": [
   [
    "Recommended gameplan",
    "Paint until about 4:30, then walk to dinner at The Battery. Book all your seats together. There are no refunds."
   ],
   [
    "Good to know",
    "You can’t bring your own drinks, and every guest needs a paid seat."
   ]
  ]
 },
 "trains": {
  "lead": "Stand beside the General, the engine stolen in the Great Locomotive Chase.",
  "facts": [
   [
    "Recommended best time to go",
    "Winter",
    "Also a good escape from summer heat"
   ],
   [
    "Indoors or out",
    "Indoors",
    "Compact, so small legs can manage it"
   ],
   [
    "Cost for two adults",
    "$20",
    "$10 each, $5 for ages 3 to 17, free under 3"
   ],
   [
    "With a toddler",
    "Great fit",
    "Real trains and a hands-on play area"
   ],
   [
    "Bring more people?",
    "Yes, any size",
    "Easy to add cousins and friends"
   ],
   [
    "Time to allow",
    "About 2 hours",
    "A Tuesday to Saturday afternoon"
   ]
  ],
  "todo": [
   [
    "Stand next to the General",
    "The real engine from the Great Locomotive Chase."
   ],
   [
    "Learn the chase",
    "Union raiders stole the train here in 1862."
   ],
   [
    "Let the little ones loose",
    "There’s a hands-on play area just for kids."
   ],
   [
    "Walk the train history",
    "Locomotives, how they were built, and the Civil War."
   ],
   [
    "Go in January",
    "Trains, Trains, Trains! is their biggest event of the year."
   ],
   [
    "Stop at the gift shop",
    "Toy trains, model trains and jams."
   ]
  ],
  "tips": [
   [
    "Recommended gameplan",
    "Museum until about 4:15, then pizza at Pisano’s, also downtown. Open Tuesday to Saturday, 9:30 to 5:00."
   ],
   [
    "Good to know",
    "Park behind the museum, at 2937 Shirley Drive."
   ]
  ]
 },
 "fossils": {
  "lead": "Dinosaurs overhead, fossils to dig up and gems to pan for.",
  "facts": [
   [
    "Recommended best time to go",
    "Summer",
    "Also good in winter, whenever you want indoors"
   ],
   [
    "Indoors or out",
    "Indoors",
    "Big enough to spend an afternoon"
   ],
   [
    "Cost for two adults",
    "$40",
    "$20 each, $16 for ages 3 to 17. Planetarium is $5 more."
   ],
   [
    "With a toddler",
    "Great fit",
    "My Big Backyard is built for little kids"
   ],
   [
    "Bring more people?",
    "Yes, any size",
    "Groups of 20 or more get a special rate"
   ],
   [
    "Time to allow",
    "About 3 hours",
    "Saturday, early afternoon"
   ]
  ],
  "todo": [
   [
    "Dig for fossils",
    "It’s included with your ticket."
   ],
   [
    "Pan for gems",
    "Also included. Bring patience."
   ],
   [
    "Walk under dinosaurs",
    "Look up when you go in."
   ],
   [
    "See the planetarium",
    "Shows are $5 more. Buy at the front desk that day."
   ],
   [
    "Play in My Big Backyard",
    "Hands-on science for the smallest kids."
   ],
   [
    "Print the treasure map",
    "Their site has a free fossil license and gem map."
   ]
  ],
  "tips": [
   [
    "Recommended gameplan",
    "Dig and pan first, then the galleries. Dinner at City Cellar and Loft in Cartersville. Open daily, 10:00 to 5:00. Dig hours vary."
   ],
   [
    "Good to know",
    "Leave backpacks in the car. No outside food, but there’s a café."
   ]
  ]
 },
 "skydive": {
  "lead": "The splurge. A short lesson, then you’re floating on a column of air.",
  "facts": [
   [
    "Recommended best time to go",
    "Any season",
    "Weekdays outside peak times cost the least"
   ],
   [
    "Indoors or out",
    "Indoors",
    "Weather never cancels it"
   ],
   [
    "Cost for two adults",
    "About $150 to $210",
    "About $75 off-peak or $105 peak, each"
   ],
   [
    "With a toddler",
    "Must be 3 to fly",
    "Anyone younger can watch"
   ],
   [
    "Bring more people?",
    "Best for a small group",
    "Ask about packages that share flights"
   ],
   [
    "Time to allow",
    "About 1½ hours",
    "Afternoon, then dinner"
   ]
  ],
  "todo": [
   [
    "Take the lesson",
    "A short class before you fly. No experience needed."
   ],
   [
    "Suit up",
    "They fit you with all the gear."
   ],
   [
    "Fly",
    "An instructor stays in the tunnel with you."
   ],
   [
    "Watch everybody else",
    "That’s half the fun."
   ],
   [
    "Take the pictures",
    "Every face in there is a good one."
   ],
   [
    "Let the kids try",
    "Ages 3 and up can fly."
   ]
  ],
  "tips": [
   [
    "Recommended gameplan",
    "Fly around 4:00, then dinner at The Battery. No one pregnant or over 300 pounds can fly. From 260 pounds, call first. Everyone signs a waiver."
   ],
   [
    "Good to know",
    "A parent signs for anyone under 18."
   ]
  ]
 },
 "cosm": {
  "lead": "A live game or a film on an 87-foot dome that wraps around your seats.",
  "facts": [
   [
    "Recommended best time to go",
    "Fall and winter",
    "Football season, plus holiday films in December"
   ],
   [
    "Indoors or out",
    "Indoors",
    "Reserve Dome seats. Standing room has limited views."
   ],
   [
    "Cost for two",
    "Varies by show",
    "Recent Dome seats ran about $28 to $89 each, with fees"
   ]
  ],
  "todo": [
   [
    "Sit in the Dome",
    "The screen wraps over and around you."
   ],
   [
    "Watch a big game",
    "It feels like you have seats at the stadium."
   ],
   [
    "See a movie there",
    "Some films are remade to fill the dome."
   ],
   [
    "Hang out after",
    "There are other bars and screens to explore."
   ]
  ],
  "tips": [
   [
    "Recommended gameplan",
    "Order dinner and drinks to your seats, then stay after the show for a drink."
   ],
   [
    "Dinner at your seats",
    "Order in the app or from a server."
   ],
   [
    "Good to know",
    "Some events are 21 and up. Big games cost more, so buy early."
   ]
  ]
 },
 "racing": {
  "lead": "Strap into full-motion racing simulators. The loser buys the first round.",
  "facts": [
   [
    "Recommended best time to go",
    "Any season",
    "Race weekends add watch parties"
   ],
   [
    "Indoors or out",
    "Indoors",
    "A good plan for a rainy night"
   ],
   [
    "Cost for two",
    "About $40",
    "From about $20 each for three races"
   ]
  ],
  "todo": [
   [
    "Go head to head",
    "Up to three of you race at once."
   ],
   [
    "Race as teams",
    "Four or more split up and score points."
   ],
   [
    "Pick your level",
    "There’s a setting for beginners."
   ],
   [
    "Sit on the patio",
    "Food and cocktails when you’re done."
   ]
  ],
  "tips": [
   [
    "Recommended gameplan",
    "Race at 6:30, then go up to the rooftop for dinner and the skyline."
   ],
   [
    "Dinner: Drawbar",
    "Rooftop dinner at Bellyard Hotel, also at The Interlock."
   ],
   [
    "Good to know",
    "It’s 21 and up after 9:00 pm. Book a race time ahead. You have to be 7 to race."
   ]
  ]
 },
 "glass": {
  "lead": "Shape molten glass together, and keep what survives.",
  "facts": [
   [
    "Recommended best time to go",
    "Fall and winter",
    "Ornament classes, and the heat feels good"
   ],
   [
    "Indoors or out",
    "Indoors",
    "A hot studio. Wear closed-toe shoes."
   ],
   [
    "Cost for two",
    "From about $104",
    "Group classes from about $52 each. Private costs more."
   ]
  ],
  "todo": [
   [
    "Work the hot glass",
    "A teacher helps you shape it."
   ],
   [
    "Pick your colors",
    "No two come out the same."
   ],
   [
    "Make an ornament",
    "A good one for the tree every year."
   ],
   [
    "Watch each other",
    "The glow is worth the trip."
   ]
  ],
  "tips": [
   [
    "Recommended gameplan",
    "Take a late-afternoon class, then have oysters in the old train depot."
   ],
   [
    "Dinner: Kimball House",
    "Oysters and cocktails. Dinner only, closed Monday."
   ],
   [
    "Good to know",
    "Glass has to cool, so plan to pick yours up another day."
   ]
  ]
 },
 "jazz": {
  "lead": "Live jazz in the galleries, with a drink in your hand.",
  "facts": [
   [
    "Recommended best time to go",
    "Any season",
    "Every third Friday, 6:00 to 10:00 pm"
   ],
   [
    "Indoors or out",
    "Indoors",
    "Seats are limited, so expect to stroll"
   ],
   [
    "Cost for two",
    "$60",
    "$30 each, or $10 each for members"
   ]
  ],
  "todo": [
   [
    "Hear live jazz",
    "Third Fridays, right in the museum."
   ],
   [
    "Wander the art",
    "More than 20,000 works in the collection."
   ],
   [
    "See what’s new",
    "The big exhibitions change all year."
   ],
   [
    "Each pick a favorite",
    "Then explain it over dinner."
   ]
  ],
  "tips": [
   [
    "Recommended gameplan",
    "Eat at 5:00, then arrive about 6:45 and catch both bands."
   ],
   [
    "Dinner: South City Kitchen",
    "Southern cooking in a Midtown bungalow. Opens for dinner at 5:00."
   ],
   [
    "Good to know",
    "Buy tickets ahead. The museum closes from 5:00 to 6:00 first. The next one is January 15, 2027."
   ]
  ]
 },
 "cocktail": {
  "lead": "Thursday nights with live music, city lights and a drink among the trees.",
  "facts": [
   [
    "Recommended best time to go",
    "Late spring to early fall",
    "In 2026 it ran Thursdays, mid-May to September 24"
   ],
   [
    "Indoors or out",
    "Outdoors",
    "Check the forecast before you buy"
   ],
   [
    "Cost for two",
    "Garden admission",
    "Admission prices vary, so check your date. Drinks are extra."
   ]
  ],
  "todo": [
   [
    "Walk the Canopy Walk",
    "A bridge up in the trees. Go before dark."
   ],
   [
    "Find the Earth Goddess",
    "A giant sculpture made of plants."
   ],
   [
    "Step into the orchids",
    "The Fuqua Orchid Center is indoors."
   ],
   [
    "Stay for the music",
    "Grab a drink and find a spot."
   ]
  ],
  "tips": [
   [
    "Recommended gameplan",
    "Arrive around 6:00, walk the canopy while it’s light, and stay for dark."
   ],
   [
    "Dinner: Longleaf",
    "The restaurant inside the garden. Reserve ahead."
   ],
   [
    "Good to know",
    "Hours got shorter in September 2026. The garden doesn’t take cash."
   ]
  ]
 },
 "bloom": {
  "lead": "Make an arrangement or pour a candle, and bring your own bottle.",
  "facts": [
   [
    "Recommended best time to go",
    "Any season",
    "Each class has a theme for the time of year"
   ],
   [
    "Indoors or out",
    "Indoors",
    "A small shop, usually two hours in the evening"
   ],
   [
    "Cost for two",
    "Varies by class",
    "The price is posted with each class"
   ]
  ],
  "todo": [
   [
    "Arrange flowers",
    "Go home with your own bouquet."
   ],
   [
    "Do candles and a board",
    "Charcuterie and Candles was a recent one."
   ],
   [
    "Press flowers into art",
    "Something to frame when you get home."
   ],
   [
    "Paint a bowl",
    "They’ve had a ceramic night too."
   ]
  ],
  "tips": [
   [
    "Recommended gameplan",
    "Have an early dinner on the lake, then get to class by 7:00."
   ],
   [
    "Dinner: AG Steakhouse",
    "On Lake Allatoona. Opens at 4:30, closed Monday and Tuesday."
   ],
   [
    "Good to know",
    "Dates are posted one at a time, so watch their page."
   ]
  ]
 },
 "strand": {
  "lead": "Comedy, concerts and classic films in a 1935 movie palace.",
  "facts": [
   [
    "Recommended best time to go",
    "Any season",
    "Check the calendar for the show you want"
   ],
   [
    "Indoors or out",
    "Indoors",
    "531 seats, so nobody is far away"
   ],
   [
    "Cost for two",
    "About $90 and up",
    "Recent comedy tickets started around $45 each"
   ]
  ],
  "todo": [
   [
    "See some comedy",
    "The room is small enough to feel close."
   ],
   [
    "Hear a concert",
    "Jazz, tribute bands and touring acts."
   ],
   [
    "See a classic film",
    "Some silent films have live music."
   ],
   [
    "Look for the organ",
    "Ask about the Mighty Allen Theatre Organ."
   ]
  ],
  "tips": [
   [
    "Recommended gameplan",
    "Dinner at 5:30, a slow walk around the Square, then the show."
   ],
   [
    "Dinner: Mac’s Chophouse",
    "A steakhouse on the same side of the Square."
   ],
   [
    "Good to know",
    "Buy from the theater’s own site. Resale sites charge more. The box office opens two hours before each show."
   ]
  ]
 },
 "pasta": {
  "lead": "Pick a chef and a menu, cook it together, then sit down and eat it.",
  "facts": [
   [
    "Recommended best time to go",
    "Winter",
    "A warm kitchen on a cold night"
   ],
   [
    "Indoors or out",
    "Indoors",
    "At a brewery, the chef’s place or yours"
   ],
   [
    "Cost for two",
    "About $120 to $330",
    "Recent classes ran $60 to $164 each"
   ]
  ],
  "todo": [
   [
    "Roll your own sushi",
    "One Marietta class meets at a brewery."
   ],
   [
    "Fold dumplings",
    "Also at a Marietta brewery, with a vegetarian option."
   ],
   [
    "Make fresh pasta",
    "Several Atlanta chefs teach it."
   ],
   [
    "Have the chef visit",
    "Some will teach it in your own kitchen."
   ]
  ],
  "tips": [
   [
    "Recommended gameplan",
    "Dinner is the class. Stop somewhere sweet on the way home."
   ],
   [
    "Dinner is included",
    "You eat what you cook."
   ],
   [
    "Good to know",
    "Tell the chef about allergies when you book. You can cancel free up to 48 hours ahead."
   ]
  ]
 }
};
