// Tyre guides (Day 7 of docs/SEO-ROADMAP.md). Loaded by _build/generate.js, which builds /guides and /guides/<slug>.
//
// Facts checked on 29 Dec 2026 against: the Highway Code (gov.uk, rules 274–287), National Highways breakdown advice,
// the Road Vehicles (Construction and Use) Regulations 1986, regulation 27 (legislation.gov.uk), and gov.uk "Check your
// vehicle is safe to drive". Keep claims to what those sources say; anything that varies by car or tyre maker says so.
//
// Added 31 Dec 2026: pothole and warning light guides, checked against the MOT inspection manual (section 5) and
// Nottinghamshire County Council's pothole page.
//
// Added 2 Jan 2027: New Year checklist, checked against the Highway Code (rules 227 and 230, annex 6) and GOV.UK MOT pages.
//
// Fields:
//   title/desc  <title> and meta description (title ≤ 60 characters, description ≤ 160)
//   h1, intro   page heading and the direct answer under it (also the Article description and a speakable section)
//   answer      "Quick answer" bullet points shown at the top of the article
//   sections    [heading, [html paragraphs or blocks]]; links to services and other guides are plain <a> tags
//   steps       optional [name, text] pairs, shown as a numbered list under `stepsTitle` and marked up as HowTo
//   faqs        [question, answer] in plain text (no HTML): they are copied into the FAQPage schema word for word
//   services    service slugs this guide is linked from (and links back to)
//   about       topics for the Article's `about`
//   published   date shown on the page and in the Article schema (YYYY-MM-DD); leave out only for the first five guides
// Order: newest first. Add each new guide at the top of the array.
const guides = [
  {
    slug: 'new-year-tyre-checklist',
    published: '2027-01-02',
    stepsTitle: 'The 10-minute New Year tyre check',
    nav: 'New Year tyre checklist',
    title: 'New Year Tyre Checklist for 2027 | Mobile Tyre Runner',
    desc: 'Start 2027 with safe tyres. A 10-minute New Year checklist: tread, pressure, damage, tyre age, spare wheel, locking wheel nut key and MOT date.',
    h1: 'New Year tyre checklist: 7 checks to start 2027 safely',
    intro: 'Happy New Year! Before the first commute or school run of 2027, spend 10 minutes on your tyres. Check the tread (at least 1.6mm by law), the pressures, any cuts or bulges, the age of the tyres, your spare or repair kit, your locking wheel nut key and your MOT date. January roads are cold, wet and dark, so it is a bad time to find a problem at the roadside.',
    short: 'Seven quick checks for your tyres before the first commute of 2027, and how to avoid a January breakdown.',
    img: 'van-and-citroen.jpg',
    imgAlt: 'Mobile Tyre Runner van next to a car on a trolley jack in a car park',
    answer: [
      'Tread: at least 1.6mm by law. Plan a replacement at around 3mm.',
      'Pressure: check it cold, against the figures in your handbook.',
      'Damage: look for cuts, bulges, and nails or screws in the tread.',
      'Age: read the four-digit date code on the sidewall.',
      'Spare wheel or repair kit: make sure it is there, and usable.',
      'Locking wheel nut key: find it now, not at the roadside.',
      'MOT: look up your expiry date for free on GOV.UK.',
    ],
    sections: [
      ['Why January is the time to check your tyres', [
        'Many cars do extra miles over Christmas, often with a full load of people and presents. Others sit on the drive for a week or two while the temperature drops. Either way, the tyres start the New Year needing a look.',
        'The roads are harder on them too. The Highway Code says stopping distances are at least double in the wet, and can be ten times greater in ice and snow than on a dry road. Your tyres are the only part of the car touching the road, so their condition matters most in exactly this weather.',
      ]],
      ['1. Tread depth', [
        'The legal minimum for cars is 1.6mm across the central three-quarters of the tread, all the way round. For a quick check, put a 20p coin in the main grooves: if you can see its outer band, the tread may be close to the limit. Our <a href="/guides/uk-tyre-tread-depth-law">tread depth guide</a> has the full test and the penalties.',
        'If you’re at around 3mm in January, plan to replace the tyres soon. Worn tyres clear less water, and there are months of wet roads still to come.',
      ]],
      ['2. Tyre pressure', [
        'Cold air lowers tyre pressure, so a tyre you last set in autumn may now be too low. Check all four before you drive, using the figures in your handbook or on the sticker in the door frame or fuel flap. If you raised the pressures for a full Christmas load, put them back to the normal figure.',
        'The Highway Code recommends checking weekly. If a dashboard warning has come on, see <a href="/guides/tyre-pressure-warning-light">what the tyre pressure warning light means</a>.',
      ]],
      ['3. Cuts, bulges and nails', [
        'Look over the outside of each tyre, and the inside edge if you can see it with the steering turned. A bulge means the tyre is damaged inside and must be replaced. If you find a nail or screw, leave it in and have it checked: it is often <a href="/guides/can-my-puncture-be-repaired">a puncture that can be repaired</a>. Winter potholes are a common cause of damage, so if you’ve hit one lately, use our <a href="/guides/pothole-tyre-damage">pothole damage guide</a>.',
      ]],
      ['4. Tyre age', [
        'Find the letters DOT on the sidewall. The last four digits of the code show the week and year the tyre was made, so 0517 means the fifth week of 2017, which makes that tyre about ten years old. There is no legal age limit for ordinary car tyres, but rubber hardens and cracks with time. Have older tyres checked by a professional, especially on a car that isn’t driven much.',
      ]],
      ['5. Spare wheel or repair kit', [
        'Lift the boot floor and see what you have. Many newer cars carry no spare wheel, only a sealant kit and a small compressor. If you have a spare, check its pressure and tread. If you have a kit, check the expiry date on the sealant bottle. Sealant only helps with small holes in the tread, not a sidewall cut or a blowout.',
      ]],
      ['6. Locking wheel nut key', [
        'If your car has locking wheel nuts, nobody can take the wheel off in the normal way without the key. Find it now and put it back in the same place every time. If it has gone missing, read <a href="/guides/lost-locking-wheel-nut-key">what to do about a lost locking wheel nut key</a>, or ask us about <a href="/services/locking-wheel-nut-removal">locking wheel nut removal</a>.',
      ]],
      ['7. Your MOT date', [
        'Worn or damaged tyres can fail an MOT, and they are easy to spot beforehand. You can check your MOT expiry date for free on GOV.UK with just your registration number. You can take the test up to a month (minus a day) before it runs out and keep the same renewal date. Driving without a valid MOT can mean a fine of up to £1,000.',
      ]],
      ['Do you need winter tyres in the UK?', [
        'They aren’t a legal requirement in the UK. Winter tyres use rubber that stays softer in the cold, which helps them grip on cold, wet, icy and snowy roads. They suit drivers in rural or hilly places who have to travel whatever the weather. All-season tyres are a middle option that stay on all year. For many drivers, good-quality tyres with plenty of tread at the right pressure are the most important thing.',
        'If you plan to drive in Europe this winter, check the rules first, because some countries require winter or all-season tyres in certain conditions.',
      ]],
      ['Found a problem? We’ll come to you', [
        'You don’t need to start the year in a garage waiting room. We can replace or repair tyres <a href="/services/home-work-tyre-fitting">at your home or work</a> across Nottinghamshire and Lincolnshire, and our <a href="/services/emergency-tyre-fitting">emergency tyre fitting</a> runs 24 hours a day, including bank holidays. Send us the tyre size on WhatsApp for a free quote. Not sure where to find it? See <a href="/guides/how-to-read-tyre-size">how to read your tyre size</a>.',
      ]],
    ],
    steps: [
      ['Park safely', 'Use a level, well-lit place away from traffic, with the tyres cold.'],
      ['Look at the tread', 'Use a 20p coin or tread gauge in the main grooves, at several points on each tyre.'],
      ['Look for damage', 'Check for cuts, bulges, cracks, and nails or screws in the tread.'],
      ['Check the pressures', 'Use a gauge or a garage air line and the figures in your handbook.'],
      ['Read the date code', 'Find the four digits after DOT to see the week and year each tyre was made.'],
      ['Open the boot', 'Check the spare wheel or repair kit, and find the locking wheel nut key.'],
      ['Look up your MOT', 'Check the expiry date on GOV.UK and set a reminder on your phone.'],
    ],
    faqs: [
      ['How often should I check my tyres in winter?', 'The Highway Code recommends checking tyre pressures weekly. Look at the tread and check for damage at the same time, and always check before a long journey.'],
      ['Are winter tyres a legal requirement in the UK?', 'No. UK law doesn’t require winter tyres, but your tyres must have at least 1.6mm of tread and be in good condition. Some European countries do have winter tyre rules, so check before you travel.'],
      ['Can tyres go flat if a car isn’t driven over Christmas?', 'They can. Tyres lose a little air naturally, and cold weather lowers the pressure further. Check the pressures before the first drive. If one tyre is much lower than the others, it may have a slow puncture.'],
      ['How old is too old for a car tyre?', 'There is no legal age limit for ordinary car tyres, but rubber hardens and cracks over time. Have older tyres checked by a professional, and replace any with cracking, bulges or low tread.'],
      ['Are you open over the New Year and on bank holidays?', 'Yes. Our helpline is open 24 hours a day, 7 days a week, including weekends and bank holidays, and we cover Nottinghamshire and Lincolnshire.'],
    ],
    services: ['home-work-tyre-fitting', 'puncture-repair', 'emergency-tyre-fitting', 'locking-wheel-nut-removal'],
    about: ['Tyre safety', 'Winter driving', 'Car maintenance'],
  },
  {
    slug: 'pothole-tyre-damage',
    published: '2026-12-31',
    stepsTitle: 'What to do after hitting a pothole',
    nav: 'Pothole tyre damage',
    title: 'Pothole Tyre Damage: What to Do | Mobile Tyre Runner',
    desc: 'Hit a pothole? How to check your tyres and wheels for damage, when it isn’t safe to drive on, who to report the pothole to, and how to claim for repairs.',
    h1: 'Hit a pothole? How to check for tyre damage and what to do',
    intro: 'Slow down gently, stop somewhere safe and look at the tyre and wheel. If there is a bulge, a deep cut, visible cords or the tyre is losing air, don’t drive on it: it needs replacing or checking where it is. If it looks fine, check the pressure and look again over the next few days, because damage doesn’t always show straight away.',
    short: 'How to spot tyre and wheel damage after a pothole, when to stop driving, and how to report the pothole and claim.',
    img: 'roadside-tyre-change.jpg',
    imgAlt: 'Mobile Tyre Runner van at a tyre change, with a tyre on the ground and a car with its wheel removed',
    answer: [
      'Stop somewhere safe and check the tyre and wheel, including the inner side if you can see it.',
      'Bulge, deep cut, exposed cords or losing air? Don’t drive on it.',
      'A bulge can’t be repaired. The tyre has to be replaced.',
      'Pulling to one side, or a new vibration? Have the car checked by a garage.',
      'Photograph the damage, and the pothole if it is safe, before you report it or claim.',
    ],
    sections: [
      ['Why potholes damage tyres', [
        'When a wheel drops into a pothole, the tyre is squeezed between the hard edge of the hole and the metal rim. That can cut the rubber, break the cords inside the sidewall, or bend or crack the wheel. The faster you hit it, the harder the impact. Tyres that are under-inflated, and low-profile tyres with short sidewalls, have less cushion to protect them.',
        'Potholes are often worse in winter. Water gets into cracks in the road, freezes and expands, and traffic then breaks up the weakened surface. A pothole full of rainwater is also easy to mistake for a harmless puddle.',
      ]],
      ['How to check your tyres and wheels', [
        'Only check the car where it is safe to stop. On a motorway, don’t get out to inspect a tyre at the side of the road: follow our <a href="/guides/flat-tyre-on-motorway">motorway flat tyre guide</a> instead. Once you’re parked somewhere safe, look for:',
        '<ul><li><strong>A bulge or lump in the sidewall.</strong> A sign that the cords inside the tyre have been damaged.</li><li><strong>Cuts, tears or exposed cords</strong> in the sidewall or tread.</li><li><strong>A tyre that looks lower than the others</strong>, or a tyre pressure warning light.</li><li><strong>A dented, bent or cracked wheel rim.</strong> A damaged rim can let air escape even if the tyre itself is sound.</li></ul>',
        'Check the tyres on the side that hit the pothole, front and rear, because both wheels may have gone through it. The inner sidewall is hard to see with the wheel on the car, so have it looked at if the impact was heavy.',
      ]],
      ['When it isn’t safe to drive on', [
        'Don’t drive on a tyre that has a bulge, exposed cords, a deep cut or is going flat. The MOT inspection manual classes a tyre with a lump or bulge caused by partial failure of its structure as a <em>dangerous</em> defect, and it is illegal to use one on the road. It could fail suddenly, even if it is holding air now.',
        'If the tyres look fine but the steering wheel is off-centre, the car pulls to one side, or there is a new vibration or knocking noise, the wheel, wheel alignment or suspension may be damaged. Take it to a garage for a check, and drive slowly and gently until then. If the car feels unsafe, don’t drive it.',
      ]],
      ['Can pothole damage be repaired?', [
        'It depends on what is damaged. A bulge or sidewall cut can’t be repaired, so the tyre must be replaced. A small puncture in the central part of the tread may be repairable: see <a href="/guides/can-my-puncture-be-repaired">can my puncture be repaired?</a> A bent or cracked wheel needs a wheel specialist to decide whether it can be repaired or must be replaced.',
        'If you need a new tyre, have the other one on the same axle checked too. Its size, type and tread should be a good match for the new tyre. Our guide on <a href="/guides/how-to-read-tyre-size">how to read your tyre size</a> shows you what to look for.',
      ]],
      ['Who to report the pothole to', [
        'Reporting a pothole helps get it fixed before it damages another car. Who looks after the road depends on where you are:',
        '<ul><li><strong>Motorways and trunk roads:</strong> National Highways, on 0300 123 5000 or through its website. In Nottinghamshire that covers the M1, A1 and A46, and trunk sections of the A52 and A453.</li><li><strong>Most other roads in Nottinghamshire:</strong> Nottinghamshire County Council.</li><li><strong>Roads in the city of Nottingham:</strong> Nottingham City Council.</li><li><strong>Most other roads in Lincolnshire:</strong> Lincolnshire County Council.</li></ul>',
        'Give the exact location: the road name, the direction of travel and a nearby landmark or house number. For a private car park, contact the owner or operator.',
      ]],
      ['Can you claim for pothole damage?', [
        'You can ask the organisation responsible for the road to pay for the damage, but there is no guarantee. Under Section 58 of the Highways Act 1980, a highway authority has a defence if it can show it took reasonable care to keep the road safe, for example with regular inspections and repairs. A claim is usually stronger if the pothole had already been reported and wasn’t fixed in a reasonable time.',
        'Good evidence helps:',
        '<ul><li>photos of the pothole, close up and from further back to show where it is, taken only if it is safe, and never on a motorway or in moving traffic;</li><li>photos of the damaged tyre and wheel;</li><li>the date, time, exact location and weather, written down as soon as you can;</li><li>names and contact details of any witnesses;</li><li>itemised quotes, invoices and receipts for the repair.</li></ul>',
        'Tell your fitter before the work starts if you plan to claim, and take photos before the damaged tyre is taken away. You may also be able to claim on your car insurance, but check your excess and how a claim would affect your no-claims bonus first.',
      ]],
      ['How to reduce the risk', [
        '<ul><li>Keep your tyres at the pressures in your handbook. See <a href="/guides/tyre-pressure-warning-light">what to do about a tyre pressure warning light</a>.</li><li>Leave a bigger gap to the car in front, so you can see the road surface in time.</li><li>Slow down on broken surfaces and for puddles you can’t see the bottom of.</li><li>Don’t swerve suddenly to avoid a pothole. Check around you, and watch for cyclists and motorcyclists, who may need to move out to avoid it.</li></ul>',
      ]],
      ['Tyre damaged by a pothole now?', [
        'If you’re parked somewhere safe in Nottinghamshire or Lincolnshire, we can come to you, day or night. Send us a photo of the damage and the tyre size on WhatsApp, and we’ll give you a free quote and an honest arrival time. See our <a href="/services/emergency-tyre-fitting">24 hour emergency tyre fitting</a> and <a href="/services/roadside-tyre-fitting">roadside tyre fitting</a>.',
      ]],
    ],
    steps: [
      ['Slow down and stop safely', 'Hold the wheel firmly, ease off the accelerator and stop where it is safe to get out, away from traffic.'],
      ['Check the tyres and wheels', 'Look for bulges, cuts, exposed cords, a dented rim or a tyre that is going down, at the front and the rear.'],
      ['Don’t drive on a damaged tyre', 'If you find any of these, leave the car where it is safely parked and call a mobile tyre fitter.'],
      ['Record the evidence', 'Photograph the damage, and the pothole if it is safe. Note the date, time and exact location.'],
      ['Report the pothole', 'Report it to the local council, or to National Highways for motorways and trunk roads.'],
      ['Keep checking', 'Check the pressure that day and look at the tyre again over the next few days, in case a bulge or slow leak appears.'],
    ],
    faqs: [
      ['Can I drive with a bulge in my tyre?', 'No. A bulge means the structure inside the tyre has been damaged, and it could fail suddenly. It is also illegal to use a tyre with a bulge caused by structural failure on the road. The tyre needs to be replaced.'],
      ['Can a pothole cause a slow puncture?', 'Yes. The impact can damage the tyre or bend the wheel rim so that air leaks out slowly. Check the pressure after hitting a pothole and again over the next few days.'],
      ['How long after hitting a pothole can tyre damage appear?', 'It can show straight away, but sometimes a bulge or slow leak only becomes noticeable days or weeks later. Look over your tyres regularly after a heavy impact.'],
      ['Will the council pay for pothole damage to my tyre?', 'Sometimes, but it isn’t guaranteed. The council can defend a claim if it shows it took reasonable care to maintain the road. Photos, the exact location and itemised receipts all help your claim.'],
      ['Can you replace a pothole-damaged tyre where my car is parked?', 'Yes, as long as it is a safe place to work. We cover Nottinghamshire and Lincolnshire 24 hours a day. If the wheel itself is bent or cracked, it will need a wheel specialist or a replacement wheel, so send us a photo first.'],
    ],
    services: ['emergency-tyre-fitting', 'roadside-tyre-fitting', 'home-work-tyre-fitting'],
    about: ['Pothole', 'Tyre damage', 'Road safety'],
  },
  {
    slug: 'tyre-pressure-warning-light',
    published: '2026-12-29',
    stepsTitle: 'What to do when the light comes on',
    nav: 'Tyre pressure warning light',
    title: 'Tyre Pressure Warning Light: What to Do | Mobile Tyre Runner',
    desc: 'Tyre pressure warning light on? What a steady or flashing light means, why it comes on in cold weather, whether you can keep driving, and how to reset it.',
    h1: 'Tyre pressure warning light on? What it means and what to do',
    intro: 'A steady tyre pressure light usually means at least one tyre is low on air. Slow down gently, stop when it is safe and look at all four tyres. If one is flat or damaged, don’t drive on it. If they look normal, check the pressures as soon as you can. A light that flashes and then stays on usually means a fault in the warning system itself.',
    short: 'What a steady or flashing tyre pressure light means, why it often comes on in the cold, and what to do next.',
    img: 'car-park-tesla.jpg',
    imgAlt: 'Mobile Tyre Runner van beside a white Tesla on a trolley jack in a car park',
    answer: [
      'Steady light: one or more tyres are probably low. Check them as soon as it is safe.',
      'Flashing, then steady: usually a fault in the warning system.',
      'Cold weather lowers tyre pressure, so the light often comes on during a cold snap.',
      'Tyre visibly flat, bulging or cut? Don’t drive on it.',
      'Light keeps coming back after you add air? You may have a slow puncture.',
    ],
    sections: [
      ['What the light looks like', [
        'On most cars it is an amber symbol shaped like a cross-section of a tyre (a horseshoe with a flat, ridged base) with an exclamation mark in the middle. It belongs to the tyre pressure monitoring system, or TPMS. Most cars first registered in the UK since late 2014 have one, and many older cars do too.',
        'It normally lights up for a moment when you switch on the ignition, then goes out. If it stays on or comes on while you’re driving, it needs your attention.',
      ]],
      ['Steady light or flashing light?', [
        '<div class="table-wrap"><table><thead><tr><th>What you see</th><th>What it usually means</th><th>What to do</th></tr></thead><tbody><tr><td><strong>Steady light</strong></td><td>One or more tyres are low on air</td><td>Stop when it is safe, look at the tyres, then check the pressures</td></tr><tr><td><strong>Flashes for about a minute, then stays on</strong></td><td>A fault in the monitoring system, such as a failed sensor</td><td>Check the pressures by hand and have the system looked at</td></tr><tr><td><strong>Light on, and the car pulls, feels heavy or vibrates</strong></td><td>A tyre may be going flat quickly</td><td>Slow down gently and stop as soon as it is safe</td></tr></tbody></table></div>',
        'Cars differ, so check your handbook for exactly what your light means.',
      ]],
      ['Why the light comes on in cold weather', [
        'Air pressure falls as the temperature drops. As a rule of thumb, a tyre loses about 1psi for every 5 to 6°C. A tyre set correctly on a mild autumn day can be a few psi low on a frosty morning, and if it was already slightly low, that can be enough to switch on the light.',
        'The light may go out after a few miles as the tyres warm up. Don’t treat that as fixed: the tyres are still low when cold, and that is when the recommended pressures apply. Check them and add air if needed.',
      ]],
      ['Can you keep driving with the light on?', [
        'Don’t ignore it. The light can’t tell you whether a tyre is slightly low or going flat, so stop at the next safe place and look. If a tyre is flat, badly down, cut or bulging, don’t drive on it. Even a short distance on a flat tyre can ruin one that could have been repaired. On a motorway, leave at the next exit or services if you can, and see our <a href="/guides/flat-tyre-on-motorway">motorway flat tyre guide</a>.',
        'If all four look normal and the car feels right, drive gently to the nearest place where you can check the pressures. Low tyres can look perfectly normal, especially low-profile and run-flat tyres, so a look on its own isn’t enough.',
      ]],
      ['How to check and set your tyre pressures', [
        'Check the tyres cold, before driving or after the car has been parked for a couple of hours. The right figures are in the handbook, and usually on a sticker inside the driver’s door frame or fuel flap. Front and rear can differ, and there is often a higher figure for a full load. Don’t use the maximum pressure printed on the tyre’s sidewall.',
        'If you have to use a garage air line after driving, the tyres will be warm and read a little high. Don’t let air out of a warm tyre to match the cold figure. Add air if it is low, then check again when the tyres are cold. Remember the spare, if you have one.',
      ]],
      ['How to reset the light', [
        'On some cars the light goes out by itself after a short drive at the correct pressures. Others need you to press a button or use a dashboard menu; your handbook will say which. Only reset it after setting all the pressures correctly. On cars that work out the pressure from wheel speed, resetting with a low tyre teaches the system the wrong starting point.',
      ]],
      ['If the light keeps coming back', [
        'If one tyre keeps losing air, there is a leak. Common causes are a nail or screw in the tread, a leaking valve, a poor seal between the tyre and the wheel, or a wheel bent by a pothole. See <a href="/guides/pothole-tyre-damage">how to check for pothole damage</a>.',
        'Topping it up every few days isn’t a repair. Have it checked soon, because a small puncture in the tread can often be fixed if the tyre hasn’t been driven on while flat. Our guide <a href="/guides/can-my-puncture-be-repaired">can my puncture be repaired?</a> explains the rules.',
      ]],
      ['Does the warning light affect the MOT?', [
        'It can. The MOT inspection manual says the system is checked on passenger cars first used on or after 1 January 2012, and a system that is malfunctioning or obviously not working is a major defect, which is a fail. A light that is on only because a tyre is low doesn’t automatically mean the system is faulty, but put the pressures right before the test.',
      ]],
      ['Tyre going down now?', [
        'We can come to your home, your workplace or a safe place at the roadside across Nottinghamshire and Lincolnshire, 24 hours a day. We’ll find out why the tyre is losing air, repair it if it is safe to, or fit a new one. See our <a href="/services/puncture-repair">mobile puncture repair</a> and <a href="/services/emergency-tyre-fitting">emergency tyre fitting</a> services.',
      ]],
    ],
    steps: [
      ['Slow down gently', 'Avoid hard braking and sharp steering. If the car pulls or feels heavy, stop as soon as it is safe.'],
      ['Stop and look at all four tyres', 'Look for a tyre that is flat or lower than the others, and for nails, cuts and bulges.'],
      ['Don’t drive on a flat or damaged tyre', 'Leave the car where it is safely parked and call a mobile tyre fitter.'],
      ['Check the pressures', 'If the tyres look normal, check them with a gauge against the figures in the handbook or on the door or fuel flap sticker.'],
      ['Add air and reset the system', 'Set every tyre to the right pressure, then follow the handbook to reset the light if it needs it.'],
      ['Check again in a day or two', 'If the same tyre has lost air, it probably has a slow puncture and needs to be looked at.'],
    ],
    faqs: [
      ['Can I drive with the tyre pressure light on?', 'Only far enough to check the tyres safely. If a tyre is flat or damaged, don’t drive on it. If they all look normal and the car feels right, drive gently to the nearest place where you can check the pressures.'],
      ['Why does my tyre pressure light come on when it is cold?', 'Air pressure falls as the temperature drops, by roughly 1psi for every 5 to 6°C. If your tyres were already slightly low, a cold night can take them below the level that switches on the light. Check them cold and add air.'],
      ['Why is my tyre pressure light still on after adding air?', 'The system may need resetting, or a short drive to update. Check that every tyre is at the right pressure, then follow your handbook. If it still won’t go out, you may have a slow puncture or a system fault.'],
      ['What does a flashing tyre pressure light mean?', 'On many cars, a light that flashes for about a minute and then stays on means a fault in the monitoring system, such as a failed sensor. Check the pressures by hand, because the system may not warn you about a low tyre.'],
      ['Is a tyre pressure warning light an MOT failure?', 'A system that is malfunctioning or obviously not working is a major defect on passenger cars first used on or after 1 January 2012, so it is a fail. A light showing only that a tyre is low is not automatically a system fault.'],
    ],
    services: ['puncture-repair', 'emergency-tyre-fitting', 'home-work-tyre-fitting'],
    about: ['Tyre pressure monitoring system', 'Tyre pressure', 'Slow puncture'],
  },
  {
    slug: 'flat-tyre-on-motorway',
    stepsTitle: 'What to do, step by step',
    nav: 'Flat tyre on the motorway',
    title: 'Flat Tyre on the Motorway: What to Do | Mobile Tyre Runner',
    desc: 'Flat tyre or blowout on a UK motorway? What to do step by step: where to stop, how to stay safe, who to call, and how to get the tyre sorted afterwards.',
    h1: 'Flat tyre on the motorway: what to do',
    intro: 'Hold the steering wheel firmly, ease off the accelerator and leave at the next junction or services if you can. If you can’t, stop as far left as possible on the hard shoulder or in an emergency area, put your hazard lights on, get out on the side away from traffic and wait behind the barrier. Don’t try to change the tyre yourself on the motorway.',
    short: 'Where to stop, how to stay safe, who to call and how to get the tyre sorted after a flat or blowout on the motorway.',
    img: 'night-call-out.jpg',
    imgAlt: 'Mobile Tyre Runner van at a night-time tyre call-out beside a 4x4',
    answer: [
      'Don’t brake hard. Hold the wheel straight, ease off and let the car slow down.',
      'Best option: leave at the next exit or pull into a service area.',
      'If you can’t: stop on the hard shoulder or in an emergency area, as far left as you can.',
      'Hazard lights on, get out on the left, and wait behind the safety barrier.',
      'Never attempt a repair or tyre change on the motorway.',
      'Stuck in a live lane, or feel in danger? Stay in the car with your seatbelt on and call 999.',
    ],
    sections: [
      ['How to tell you have a flat tyre while driving', [
        'A tyre that is losing air usually gives itself away: the steering feels heavy or pulls to one side, there is a rumbling or flapping noise, the car vibrates, or the tyre pressure warning light comes on. A blowout is sudden and loud, and the car may lurch towards the side of the burst tyre.',
        'Whatever happens, your first job is to keep control. Grip the steering wheel firmly with both hands, keep the car pointing straight, and ease off the accelerator. Avoid braking hard or swerving: let the car slow down gradually, then brake gently once it is under control. Check your mirrors and indicate left as early as you can.',
      ]],
      ['Where to stop: leave the motorway if you can', [
        'The Highway Code says the safest place to stop is somewhere designed for parking, and on a motorway that means a service area. If you can get to the next exit or services, do so, driving slowly. Driving a short distance on a flat tyre may damage the tyre or the wheel, but a wheel can be replaced; you can’t.',
        'If you can’t reach an exit or services, other places of relative safety are an emergency area (on motorways without a hard shoulder, marked by blue signs with an orange SOS telephone symbol), or the hard shoulder. Stop as far to the left as possible, with your wheels turned to the left.',
        'Never stop in a live lane unless the car simply won’t go any further, and never drive in a lane closed by a red X.',
      ]],
      ['Once you’ve stopped: get yourself safe', [
        '<ul><li>Switch on your hazard warning lights. In the dark or in poor visibility, keep your sidelights on too.</li><li>Get out by the doors furthest from the traffic (normally the left-hand side), with all your passengers, if it is safe to do so.</li><li>Wait behind the safety barrier where there is one, well away from your vehicle and the moving traffic.</li><li>Leave pets in the car unless it isn’t safe to.</li><li>Don’t put a warning triangle on a motorway.</li><li>Don’t try to repair the car or change the wheel. The Highway Code says plainly: do not attempt repairs on the motorway.</li></ul>',
        'If you can’t get out safely, or you’re stopped in a live lane, stay in the car with your seatbelt on and your hazard lights flashing, and call 999 straight away.',
      ]],
      ['Who to call', [
        'In an emergency area, or if you can’t get to a safe place, call National Highways on 0300 123 5000 (or use the SOS phone in the emergency area). They can close a lane, send a traffic officer and warn other drivers. Once you’re in an emergency area, don’t pull out again until you’ve spoken to them.',
        'Then call your breakdown provider, or a recovery service, to move the car to a safe place off the motorway. If at any point you feel your life is in danger, call 999.',
      ]],
      ['Getting the tyre fixed once you’re safe', [
        'Once the car is somewhere safe off the motorway, such as a service area car park, a lay-by on a quieter road after recovery, or your own driveway, a mobile tyre fitter can come to you and fit a new tyre or repair the puncture on the spot. That saves a second tow to a garage and a wait for the garage to open.',
        'When you call us, tell us exactly where the car is (a WhatsApp location pin is ideal), the tyre size from the sidewall, and whether you have the locking wheel nut key. We’ll always tell you honestly whether it is safe for us to work where the car is. Our <a href="/services/emergency-tyre-fitting">24 hour emergency tyre fitting</a> runs day and night, and our <a href="/services/roadside-tyre-fitting">roadside tyre fitting</a> page explains how we work at the side of the road.',
      ]],
      ['Space-saver spares, run-flats and sealant kits', [
        '<strong>Space-saver spare:</strong> fine to get you home or to a safe place, but it is only meant for short journeys at reduced speed. The maximum speed (often 50mph) is printed on the wheel or a sticker. Replace it with a proper tyre as soon as you can.',
        '<strong>Run-flat tyres:</strong> designed to keep going after a puncture for a limited distance at reduced speed, typically up to around 50 miles at up to 50mph. Check your handbook for the exact limits, and get the tyre checked before you go any further than you need to.',
        '<strong>Tyre sealant kits:</strong> a temporary fix for small punctures in the tread only. They won’t seal a sidewall cut or a blowout. Tell your fitter you’ve used sealant, because the tyre has to be removed, cleaned out and inspected. See <a href="/guides/can-my-puncture-be-repaired">can my puncture be repaired?</a>',
      ]],
      ['How to make a motorway flat less likely', [
        'Check your tyre pressures at least once a month and before long journeys, using the figures in your handbook or on the sticker in the door frame or fuel flap. Look for cuts, bulges and nails, and keep an eye on the tread: the legal minimum is 1.6mm, and our <a href="/guides/uk-tyre-tread-depth-law">tread depth guide</a> explains how to check it in a minute with a 20p coin. Under-inflated, worn or damaged tyres are far more likely to fail at motorway speeds.',
      ]],
    ],
    steps: [
      ['Keep control', 'Hold the steering wheel firmly, ease off the accelerator and avoid hard braking. Let the car slow down gradually.'],
      ['Leave the motorway if you can', 'Drive slowly to the next exit or service area. A damaged wheel is better than stopping on the motorway.'],
      ['If not, stop far left', 'Use an emergency area or the hard shoulder. Stop as far left as possible with the wheels turned to the left.'],
      ['Lights on, get out on the left', 'Switch on your hazard lights, get everyone out on the side away from traffic and wait behind the barrier.'],
      ['Call for help', 'Call National Highways on 0300 123 5000 from an emergency area, then your breakdown provider. In a live lane or in danger, stay in the car and call 999.'],
      ['Get the tyre sorted off the motorway', 'Once the car is somewhere safe, a mobile tyre fitter can repair or replace the tyre where it is parked.'],
    ],
    faqs: [
      ['Can I change a tyre on the hard shoulder?', 'No. The Highway Code tells drivers not to attempt repairs on the motorway, and the hard shoulder is a dangerous place to work, with traffic passing at high speed. Get behind the barrier and call for help instead.'],
      ['Is it OK to drive on a flat tyre to the next exit?', 'A short, slow drive to the next exit or service area is usually safer than stopping on the motorway, even though it may damage the tyre or wheel. If the car is hard to control or the tyre has come apart, stop as far left as you can on the hard shoulder or in an emergency area instead.'],
      ['Who do I call if I break down on a smart motorway?', 'If you are in an emergency area, call National Highways on 0300 123 5000 or use the SOS phone there, then call your breakdown provider. If you are stopped in a live lane or feel in danger, stay in the car with your seatbelt on and hazard lights on, and call 999.'],
      ['Can a mobile tyre fitter come to me on the motorway?', 'We only work where it is safe to do so. If your car is on the hard shoulder or in an emergency area, the safe option is normally to have it recovered to a safe place off the motorway first, such as a service area or a road off the next junction. Call us, tell us exactly where you are, and we will advise.'],
      ['How fast can I drive on a space-saver spare?', 'Most space-saver spares have a maximum speed, often 50mph, printed on the wheel or a sticker, and they are only meant for short distances. Replace it with a full-size tyre as soon as you can.'],
    ],
    services: ['emergency-tyre-fitting', 'roadside-tyre-fitting', 'puncture-repair'],
    about: ['Flat tyre', 'Motorway breakdown', 'Road safety'],
  },
  {
    slug: 'can-my-puncture-be-repaired',
    stepsTitle: 'How a puncture is checked and repaired',
    nav: 'Can my puncture be repaired?',
    title: 'Can My Tyre Puncture Be Repaired? | Mobile Tyre Runner',
    desc: 'Can a punctured tyre be repaired? BS AU 159 explained: the repair zone, the size limit, when a tyre must be replaced, and why a plug on its own isn’t enough.',
    h1: 'Can my puncture be repaired? BS AU 159 explained',
    intro: 'Often, yes. Under British Standard BS AU 159, a car tyre can usually be repaired if the puncture is small (generally up to 6mm across, which covers most nails and screws), it is in the central three-quarters of the tread, and the tyre hasn’t been damaged by being driven on while flat. Damage in the sidewall or shoulder means a new tyre.',
    short: 'The British Standard for tyre repairs in plain English: which punctures can be fixed, which can’t, and how a proper repair is done.',
    img: 'kerbside-wheel-off.jpg',
    imgAlt: 'Car at the kerb with its wheel removed for a puncture check, Mobile Tyre Runner van behind',
    answer: [
      'Repairable: a small puncture (generally up to 6mm) in the central three-quarters of the tread.',
      'Not repairable: damage in the sidewall or shoulder, large cuts, bulges or exposed cords.',
      'A tyre driven on while flat often has internal damage and must be replaced.',
      'A proper repair is done from the inside, with the tyre off the wheel and inspected.',
      'Leave the nail or screw in place until the tyre is checked.',
    ],
    sections: [
      ['What is BS AU 159?', [
        'BS AU 159 is the British Standard that sets out how tyres for cars and light vans should be repaired. Reputable tyre fitters in the UK use it to decide whether a puncture can be repaired safely and how the repair should be done. A repair carried out to the standard is designed to be permanent, so the tyre can go back into normal use.',
        'It is not about whether a repair is possible in theory. It is about whether the repaired tyre will be safe at speed, with a full load, for the rest of its life. That is why some punctures that look small still mean a new tyre.',
      ]],
      ['The repair zone: the central three-quarters of the tread', [
        'Picture the tread split into eight equal strips across its width. The middle six strips (the central three-quarters) are the repairable area. The outer strip on each side, the shoulder, is not, and neither is the sidewall.',
        'The reason is flex. The shoulder and sidewall bend every time the wheel turns, far more than the middle of the tread. A repair there is much more likely to work loose or fail, so the standard doesn’t allow it.',
      ]],
      ['How big can the hole be?', [
        'For car tyres, the damage generally needs to be no more than 6mm across. Most nails and screws are well within that. Larger holes, slashes and long cuts are not repairable.',
        'The tyre also has to be in good enough condition to be worth repairing: there must be legal tread left (at least 1.6mm, see our <a href="/guides/uk-tyre-tread-depth-law">tread depth guide</a>), and the new repair must not overlap an old one.',
      ]],
      ['When a tyre has to be replaced instead', [
        '<ul><li>The puncture is in the sidewall or the shoulder.</li><li>The hole is larger than the limit, or it is a cut or tear rather than a puncture.</li><li>The tyre has been driven on while flat or badly under-inflated. This can damage it from the inside, often leaving rubber dust or a crease line around the inner wall, even when the outside looks fine.</li><li>There is a bulge, lump or exposed cord. These also make a tyre illegal to use.</li><li>The tread is at or below the legal limit of 1.6mm.</li><li>The new damage would overlap or sit too close to an earlier repair.</li><li>The bead (the edge that seals against the wheel) is damaged.</li></ul>',
        'If a tyre can’t be repaired, a good fitter will show you why. We would rather explain than sell you a tyre you don’t need.',
      ]],
      ['How a proper repair is done', [
        'A safe repair can’t be done from the outside alone. The tyre is taken off the wheel so the inside can be inspected for hidden damage. If it passes, the hole is cleaned and prepared, and a combined plug-and-patch repair is fitted from the inside. The plug fills the hole through the tread and the patch seals the inner lining. The tyre is then refitted, inflated to the correct pressure and checked for leaks.',
        'A “string plug” pushed in from the outside, without removing the tyre, is only a temporary get-you-home fix. It doesn’t let anyone check the inside, and it isn’t a repair to BS AU 159.',
      ]],
      ['Run-flat tyres and tyre sealant', [
        '<strong>Run-flats:</strong> tyre makers’ rules differ. Some don’t allow run-flat tyres to be repaired at all; others allow it only if the tyre hasn’t been driven far while deflated. Tell us the make and size and we’ll check.',
        '<strong>Sealant:</strong> a sealant kit can get you moving, but it is a temporary fix. Tell your fitter you’ve used it: the tyre still needs to come off the wheel to be cleaned out and inspected before it can be repaired.',
      ]],
      ['Got a puncture now?', [
        'Don’t drive on it if you can avoid it: every mile on a soft tyre makes a repair less likely. Leave any nail or screw where it is, because it often slows the leak. Then call or WhatsApp us a photo of the damage. We’ll come to you, check the tyre properly and repair it if it is safe; if not, we can fit a new one there and then. See our <a href="/services/puncture-repair">mobile puncture repair</a> service, or <a href="/services/emergency-tyre-fitting">emergency tyre fitting</a> if you’re stuck.',
      ]],
    ],
    steps: [
      ['Take the tyre off the wheel', 'The wheel is removed from the car and the tyre is taken off the rim, so it can be checked inside and out.'],
      ['Inspect it', 'The fitter looks for hidden damage inside the tyre, checks the tread depth and finds exactly where the puncture is.'],
      ['Check it against BS AU 159', 'The puncture must be small, in the central three-quarters of the tread, and clear of any earlier repair.'],
      ['Repair it from the inside', 'The hole is cleaned and prepared, and a combined plug-and-patch repair is fitted to seal the hole and the inner lining.'],
      ['Refit and check', 'The tyre goes back on the wheel, is inflated to the correct pressure and checked for leaks, and the wheel is refitted.'],
    ],
    faqs: [
      ['Should I pull the nail out of my tyre?', 'No. Leave it where it is. A nail or screw often partly blocks the hole and slows the leak, and pulling it out can make the tyre go flat quickly. Get the tyre checked as soon as you can.'],
      ['Is a repaired tyre as safe as a new one?', 'A repair carried out properly to BS AU 159, from the inside with the tyre removed and inspected, is designed to be permanent, so the tyre can go back into normal use. A plug pushed in from the outside is only a temporary fix.'],
      ['Can a tyre be repaired more than once?', 'Sometimes. Each repair has to meet the standard on its own, and repairs must not overlap or sit too close together. A tyre with several repairs close to each other should be replaced.'],
      ['Can a puncture in the sidewall be repaired?', 'No. The sidewall and the shoulder flex every time the wheel turns, so a repair there could fail. Damage in those areas means the tyre has to be replaced.'],
      ['How long can I drive on a slow puncture?', 'It is best not to. Driving on an under-inflated tyre heats and damages it from the inside, which can turn a repairable puncture into a tyre that has to be replaced, and it affects braking and handling. Have it checked where the car is parked.'],
    ],
    services: ['puncture-repair', 'emergency-tyre-fitting', 'home-work-tyre-fitting', 'roadside-tyre-fitting'],
    about: ['Tyre puncture repair', 'BS AU 159', 'Tyre safety'],
  },
  {
    slug: 'uk-tyre-tread-depth-law',
    stepsTitle: 'How to do the 20p tread test',
    nav: 'UK tyre tread depth law',
    title: 'UK Tyre Tread Depth Law: 1.6mm Limit | Mobile Tyre Runner',
    desc: 'The UK legal minimum tyre tread depth for cars is 1.6mm. Where it is measured, the penalties, how to check with a 20p coin, and when to replace your tyres.',
    h1: 'UK tyre tread depth law: the 1.6mm limit explained',
    intro: 'In the UK, car tyres must have at least 1.6mm of tread across the central three-quarters of the tread, all the way around the tyre. Driving with tyres below the limit can mean a fine of up to £2,500 and 3 penalty points for each illegal tyre. Many drivers replace tyres at around 3mm, because grip in the wet drops off as the tread wears.',
    short: 'The legal minimum tread depth, where it is measured, the fines and points, and how to check your tyres in a minute.',
    img: 'home-driveway-kia.jpg',
    imgAlt: 'Mobile Tyre Runner van on a home driveway fitting a new tyre to a red Kia',
    answer: [
      'Cars, light vans (up to 3,500kg) and light trailers: at least 1.6mm of tread.',
      'Measured across the central three-quarters of the tread, around the whole tyre.',
      'Penalty: up to £2,500 and 3 penalty points per illegal tyre.',
      'Cuts, bulges and exposed cords also make a tyre illegal, whatever the tread depth.',
      'Quick check: the 20p test. Many drivers replace tyres at around 3mm.',
    ],
    sections: [
      ['The law in plain English', [
        'Tyre condition is covered by regulation 27 of the Road Vehicles (Construction and Use) Regulations 1986. For cars, light vans up to 3,500kg and light trailers such as caravans, the grooves of the tread must be at least 1.6mm deep in a continuous band across the central three-quarters of the tread, and round the entire circumference of the tyre.',
        'That means one bald patch is enough to make a tyre illegal, even if the rest of it is fine. It also means the outer edges are not part of the legal measurement, but they still matter for safety (see uneven wear below). Motorcycles, large vehicles and buses have a lower limit of 1mm.',
      ]],
      ['Other things that make a tyre illegal', [
        'Tread depth is only part of it. Under the same regulation, a tyre is also illegal to use on the road if:',
        '<ul><li>it has a cut longer than 25mm or 10% of the tyre’s section width (whichever is greater) that is deep enough to reach the ply or cord;</li><li>it has a lump, bulge or tear caused by the structure separating or failing;</li><li>any of the ply or cord is exposed;</li><li>it isn’t inflated to suit the way the vehicle is being used;</li><li>it is unsuitable for the vehicle, or for the types of tyre fitted to its other wheels.</li></ul>',
        'A bulge in the sidewall usually comes from hitting a pothole or kerb. It is a sign the tyre’s structure has been damaged and it can fail suddenly, so it needs replacing, not repairing.',
      ]],
      ['Fines and penalty points', [
        'GOV.UK says you can be fined up to £2,500, banned from driving and get 3 penalty points for driving a vehicle in a dangerous condition, and tyres must have the correct tread depth and be free of cuts and defects. The penalty can apply to each illegal tyre, so four worn tyres could mean 12 points, which is enough for a ban.',
        'Worn or damaged tyres are also an MOT failure, and driving on illegal tyres could affect an insurance claim if you have an accident.',
      ]],
      ['How to check your tread depth', [
        '<strong>Tread wear indicators.</strong> Most tyres have small raised bars moulded into the bottom of the main grooves, set at 1.6mm. If the tread has worn down level with the bars, the tyre is at the legal limit. Their position is often marked on the shoulder with a small triangle or the letters TWI.',
        '<strong>The 20p test.</strong> Put a 20p coin into the main grooves at several points around the tyre and across its width. If you can see the outer band of the coin, the tread may be close to or below the limit, and the tyre should be checked by a professional.',
        '<strong>A tread depth gauge</strong> is cheap, gives an exact reading in millimetres and is worth keeping in the car.',
      ]],
      ['Why many drivers change tyres at 3mm', [
        'The legal limit is a minimum, not a recommendation. Tread grooves clear water from under the tyre; as they wear, the tyre clears less water, stopping distances in the wet get longer and the risk of aquaplaning rises. That’s why many drivers and tyre makers suggest replacing tyres at around 3mm rather than waiting for 1.6mm.',
      ]],
      ['Look out for uneven wear', [
        'Tyres don’t always wear evenly. Wear on the inner or outer edge, which is easy to miss, often points to wheel alignment (tracking) being out; wear in the centre or on both edges can point to the wrong tyre pressures. Check the whole width of the tread, including the inside edge, by turning the steering to full lock.',
      ]],
      ['Is there a legal age limit for car tyres?', [
        'No, not for cars. Since 1 February 2021, tyres more than 10 years old have been banned on the front axles of buses, coaches and goods vehicles over 3,500kg, and on any single-fitted wheel of a minibus, but the rule doesn’t cover cars. Rubber does harden and crack with age, though, so have older tyres checked. You can find a tyre’s age from its date code: see <a href="/guides/how-to-read-tyre-size">how to read your tyre size</a>.',
      ]],
      ['Tyres close to the limit?', [
        'If your tread is getting low, you don’t need to take time out to visit a garage. We fit new tyres <a href="/services/home-work-tyre-fitting">at home or at work</a> across Nottinghamshire and Lincolnshire, from budget to premium brands, with a price agreed upfront. If a tyre has failed already, our <a href="/services/emergency-tyre-fitting">emergency tyre fitting</a> runs 24 hours a day.',
      ]],
    ],
    steps: [
      ['Find a 20p coin', 'Any 20p coin will do. It is a quick rough check, not an exact measurement.'],
      ['Put it in the main groove', 'Insert the coin into one of the main tread grooves, with the outer band at the bottom of the groove.'],
      ['Look at the outer band', 'If the outer band is hidden, the tread there is above the limit. If you can see it, the tread may be close to or below 1.6mm.'],
      ['Check all the way round', 'Repeat at three or four points around the tyre and across its width, including the inner edge. Then check every tyre.'],
      ['Get it checked if in doubt', 'If any part looks close to the limit, have the tyre measured properly with a tread depth gauge and replaced if needed.'],
    ],
    faqs: [
      ['What is the legal minimum tyre tread depth in the UK?', 'For cars, light vans up to 3,500kg and light trailers, it is 1.6mm across the central three-quarters of the tread, in a continuous band around the entire tyre. Motorcycles and large vehicles have a 1mm limit.'],
      ['Is the fine for bald tyres per tyre?', 'Yes, it can be. Driving with a tyre below the legal limit can mean a fine of up to £2,500 and 3 penalty points for each illegal tyre, so several worn tyres could lead to a driving ban.'],
      ['Does the 1.6mm limit apply to vans?', 'Yes, for light vans with a maximum weight of up to 3,500kg. The same 1.6mm limit applies as for cars.'],
      ['Is there a legal age limit for car tyres?', 'No. The 10-year limit introduced in February 2021 applies to the front axles of buses, coaches and heavy goods vehicles and to single-fitted wheels on minibuses, not to cars. Older tyres should still be checked for cracking and hardening.'],
      ['How often should I check my tyres?', 'At least once a month and before any long journey. Check the tread depth, the pressures and look for cuts, bulges or anything stuck in the tread.'],
    ],
    services: ['home-work-tyre-fitting', 'emergency-tyre-fitting', 'roadside-tyre-fitting'],
    about: ['Tyre tread depth', 'UK tyre law', 'Tyre safety'],
  },
  {
    slug: 'lost-locking-wheel-nut-key',
    nav: 'Lost locking wheel nut key',
    title: 'Lost Locking Wheel Nut Key? What to Do | Mobile Tyre Runner',
    desc: 'Lost or broken your locking wheel nut key? Where to look first, getting a replacement key, why DIY removal is risky, and how a fitter removes the nuts.',
    h1: 'Lost locking wheel nut key: your options',
    intro: 'First, check the usual places: the glovebox, under the boot floor near the spare wheel or jack, and the boot side pockets. If it’s really gone, you can often order a replacement key using the code from the original set, or a tyre fitter can remove the locking nuts with specialist tools and fit standard wheel bolts in their place.',
    short: 'Where to look, how to get a replacement key, and how locking nuts are removed safely when the key is lost or broken.',
    img: 'roadside-mercedes.jpg',
    imgAlt: 'Mercedes at the roadside with a wheel removed and tyre tools on the ground',
    answer: [
      'Look first: glovebox, boot floor, spare wheel well, jack or tool kit, door pockets.',
      'Have the key code? A main dealer or the lock maker may be able to supply a new key.',
      'No key and no code? A tyre fitter can remove the locking nuts with specialist tools.',
      'Avoid DIY hammering or drilling: it can damage the wheel and the studs.',
      'Afterwards, fit standard bolts or a new locking set, and note the new key code.',
    ],
    sections: [
      ['What is a locking wheel nut?', [
        'Most cars with alloy wheels have one locking wheel nut (or bolt) on each wheel, to stop the wheels being stolen. Each one has a patterned head that can only be turned with a matching key, an adapter that fits between the nut and the wheel brace. Without that key, the wheel can’t be taken off, so a simple puncture turns into a car you can’t move.',
      ]],
      ['Where to look first', [
        'Before anything else, search the car properly. Locking wheel nut keys are often in:',
        '<ul><li>the glovebox, sometimes in the handbook wallet;</li><li>under the boot floor, in or next to the spare wheel or the tyre repair kit;</li><li>the jack or tool kit compartment, or the side pockets of the boot;</li><li>the door pockets, centre console or under the seats.</li></ul>',
        'If a garage or tyre shop worked on the car recently, they may have left it somewhere different, or kept it by mistake, so give them a call. If you bought the car recently, ask the seller or dealer.',
      ]],
      ['Option 1: get a replacement key', [
        'Many locking nut sets come with a code card, or have a reference number on the key itself. Check the car’s paperwork and service book for it. With the code, the car’s main dealer or the maker of the locking nuts may be able to supply a replacement key. They will normally ask for proof that you own the car, such as the V5C logbook, and it can take a few days to arrive.',
        'Some main dealers can also identify a key for their own brand’s locking nuts from the pattern on the nut, so it is worth a call if the car still has its original nuts.',
      ]],
      ['Option 2: have the locking nuts removed', [
        'If there is no key and no code, or you need the wheel off today, a tyre fitter can remove the locking nuts using specialist removal tools. Once each nut is off, it is replaced with a standard wheel bolt (or nut) of the right type and tightened to the correct torque, so the car is safe to drive straight away.',
        'Done carefully with the right tools, removal doesn’t normally damage the wheel. A badly seized or rounded nut carries a small risk of marking the alloy, and we’ll always explain that before we start. Tell us if your wheels are special or high-value, so we can plan the job.',
      ]],
      ['Why DIY removal is a bad idea', [
        'There are plenty of online videos showing people hammering a cheap socket onto a locking nut, drilling it, or welding something to it. These methods can damage the wheel, strip the threads on the stud or hub, or leave a half-removed nut that is even harder to deal with. They can also cause injury. With the right tools, it is a quick job for a professional.',
      ]],
      ['Flat tyre and no locking wheel nut key?', [
        'This is one of the most common call-outs we get. Tell us when you call that the key is missing or broken, and we’ll bring the removal tools, take off the locking nut and then repair or replace the tyre on the same visit, at the roadside, at home or at work. See our <a href="/services/locking-wheel-nut-removal">locking wheel nut removal</a> service and <a href="/services/emergency-tyre-fitting">24 hour emergency tyre fitting</a>.',
      ]],
      ['Lease, company or hire car?', [
        'Check with the leasing, fleet or hire company first. They may hold the key code, have their own approved repairer, or have rules about who can work on the car.',
      ]],
      ['Stop it happening again', [
        'Once the problem is sorted, either keep the standard bolts or buy a new set of locking nuts with a new key. Write the key code down and keep it somewhere safe at home, not just in the car. Keep the key in the same place every time, and when a garage or tyre fitter works on the car, ask them to put it back where you keep it.',
      ]],
    ],
    faqs: [
      ['Can I drive without locking wheel nuts?', 'Yes. Locking wheel nuts are there to protect against wheel theft, not because the law requires them. The car is safe to drive as long as every wheel has the correct number of the right standard bolts or nuts, tightened to the correct torque.'],
      ['How do I know if my car has locking wheel nuts?', 'Look at the wheel bolts or nuts on each wheel. A locking one usually looks different from the others, often with a patterned, rounded or slotted head, and needs a special key to turn it. There is normally one per wheel.'],
      ['Where can I get a replacement locking wheel nut key?', 'If you have the key code from the original set, the car’s main dealer or the maker of the locking nuts may be able to supply one, usually with proof of ownership. Without a code, the locking nuts can be removed by a tyre fitter with specialist tools.'],
      ['Will removing a locking wheel nut damage my alloy wheel?', 'Done carefully with the right tools, it doesn’t normally cause damage. A badly seized or rounded nut carries a small risk of marking the wheel, which a good fitter will explain before starting.'],
      ['What if my locking wheel nut key is broken or rounded?', 'Stop using it, because a damaged key can also damage the nut and make removal harder. The options are the same as for a lost key: order a replacement with the code, or have the locking nuts removed.'],
    ],
    services: ['locking-wheel-nut-removal', 'emergency-tyre-fitting'],
    about: ['Locking wheel nut', 'Wheel removal', 'Car maintenance'],
  },
  {
    slug: 'how-to-read-tyre-size',
    stepsTitle: 'How to find and read your tyre size',
    nav: 'How to read your tyre size',
    title: 'How to Read Your Tyre Size | Mobile Tyre Runner',
    desc: 'What 205/55 R16 91V means: width, profile, rim size, load index and speed rating explained, plus where to find your tyre size and the other sidewall markings.',
    h1: 'How to read your tyre size',
    intro: 'Your tyre size is printed on the sidewall, for example 205/55 R16 91V. That means the tyre is 205mm wide, its sidewall height is 55% of its width, it is a radial (R) tyre for a 16-inch wheel, it can carry up to 615kg (load index 91), and it is rated for speeds up to 149mph (speed rating V).',
    short: 'What every part of a tyre size such as 205/55 R16 91V means, where to find yours, and the other markings on the sidewall.',
    img: 'workplace-car-park-bmw.jpg',
    imgAlt: 'BMW on a trolley jack in a work car park with the Mobile Tyre Runner van alongside',
    answer: [
      '205 = width in millimetres.',
      '55 = profile: sidewall height as a percentage of the width.',
      'R16 = radial tyre for a 16-inch wheel.',
      '91 = load index (615kg per tyre).',
      'V = speed rating (up to 149mph, 240km/h).',
    ],
    sections: [
      ['Where to find your tyre size', [
        'The size is moulded into the sidewall of every tyre, in large characters, usually near the brand name. You can also find the sizes the car maker approves in the handbook, and on a sticker that is often inside the driver’s door frame or the fuel filler flap (that sticker usually shows the correct tyre pressures too).',
        'It is worth checking both: if a previous owner fitted the wrong size, the tyre on the car may not match what the car maker specifies. Check the front and rear tyres as well, because some cars use different sizes on each axle.',
      ]],
      ['What each part means', [
        '<div class="table-wrap"><table><thead><tr><th>Marking</th><th>Means</th><th>In this example</th></tr></thead><tbody><tr><td><strong>205</strong></td><td>Width of the tyre from sidewall to sidewall, in millimetres</td><td>205mm wide</td></tr><tr><td><strong>55</strong></td><td>Profile or aspect ratio: the sidewall height as a percentage of the width</td><td>Sidewall about 113mm high (55% of 205mm)</td></tr><tr><td><strong>R</strong></td><td>Construction: R means radial, which almost all car tyres are</td><td>Radial</td></tr><tr><td><strong>16</strong></td><td>Wheel (rim) diameter in inches</td><td>Fits a 16-inch wheel</td></tr><tr><td><strong>91</strong></td><td>Load index: the most weight each tyre can carry at the right pressure</td><td>615kg per tyre</td></tr><tr><td><strong>V</strong></td><td>Speed rating: the maximum speed the tyre is designed for</td><td>149mph (240km/h)</td></tr></tbody></table></div>',
        'A lower profile number means a shorter sidewall, which is common on sportier cars. The width and profile together decide how the tyre fits the wheel and the wheel arch, which is why the size needs to match exactly.',
      ]],
      ['Speed ratings', [
        '<div class="table-wrap"><table><thead><tr><th>Rating</th><th>Maximum speed</th></tr></thead><tbody><tr><td>Q</td><td>99mph (160km/h)</td></tr><tr><td>R</td><td>106mph (170km/h)</td></tr><tr><td>S</td><td>112mph (180km/h)</td></tr><tr><td>T</td><td>118mph (190km/h)</td></tr><tr><td>H</td><td>130mph (210km/h)</td></tr><tr><td>V</td><td>149mph (240km/h)</td></tr><tr><td>W</td><td>168mph (270km/h)</td></tr><tr><td>Y</td><td>186mph (300km/h)</td></tr></tbody></table></div>',
        'The speed rating isn’t only about top speed: it reflects how the tyre is built and how it copes with heat and load. Fit tyres with at least the speed rating the car maker specifies, even if you never drive that fast. A lower rating can affect handling and may affect your insurance.',
      ]],
      ['Load index', [
        'The load index is a code for the maximum weight each tyre can carry. Some common examples: 88 = 560kg, 91 = 615kg, 94 = 670kg, 95 = 690kg, 98 = 750kg. Replacement tyres should have at least the load index the car maker specifies; vans, 4x4s and heavier cars often need a higher one.',
      ]],
      ['Other markings on the sidewall', [
        '<ul><li><strong>XL or Reinforced:</strong> an extra-load version of the tyre, built to carry more weight than the standard version of the same size.</li><li><strong>M+S:</strong> mud and snow, a marking the tyre maker gives to tyres with a tread designed for those conditions.</li><li><strong>Three-peak mountain snowflake:</strong> a symbol showing the tyre has passed a standard test for performance in snow, found on winter and many all-season tyres.</li><li><strong>DOT date code:</strong> the last four digits after “DOT” show when the tyre was made: week, then year. 2324 means week 23 of 2024.</li><li><strong>Run-flat marking:</strong> run-flat tyres carry a marking such as RFT, ROF, SSR or ZP, depending on the brand. They shouldn’t be swapped for normal tyres without checking, because cars with run-flats often have no spare wheel.</li><li><strong>Rotation arrow or “Outside”:</strong> directional tyres must turn the way the arrow points, and asymmetric tyres must have the side marked “Outside” facing out.</li></ul>',
        'New tyres sold in the UK also come with a tyre label, which grades fuel efficiency and wet grip from A (best) to E, and shows the external rolling noise in decibels.',
      ]],
      ['Choosing a replacement tyre', [
        'Stick to a size the car maker approves for your model, with a load index and speed rating at least as high as specified. Fit the same size and type of tyre on both wheels of an axle, so the car handles evenly. A different size can affect the speedometer reading, handling and the car’s safety systems, and your insurer may need to know.',
        'When you call us for a quote, just read us the size from the sidewall, or send a photo of it on WhatsApp, and we’ll confirm it and bring the right tyre. We fit <a href="/services/home-work-tyre-fitting">at home or at work</a> and at the <a href="/services/roadside-tyre-fitting">roadside</a>, 24 hours a day. If the tyre has a puncture rather than wear, it may not need replacing at all: see <a href="/guides/can-my-puncture-be-repaired">can my puncture be repaired?</a>',
      ]],
    ],
    steps: [
      ['Find the size on the sidewall', 'Look for the line of large characters on the side of the tyre, such as 205/55 R16 91V.'],
      ['Read the width and profile', 'The first number is the width in millimetres; the number after the slash is the sidewall height as a percentage of the width.'],
      ['Read the construction and wheel size', 'R means radial; the number after it is the wheel diameter in inches.'],
      ['Read the load index and speed rating', 'The final number is the load index and the letter is the speed rating. Match or exceed the car maker’s specification.'],
      ['Check it against the car', 'Compare it with the handbook or the sticker in the door frame or fuel flap, and check the front and rear tyres.'],
    ],
    faqs: [
      ['Where is the tyre size on my car?', 'It is printed on the sidewall of each tyre, for example 205/55 R16 91V. The sizes the car maker approves are also in the handbook and often on a sticker inside the driver’s door frame or fuel filler flap.'],
      ['Can I fit a different tyre size to my car?', 'Only a size the car maker approves for your model. A different size can affect the speedometer reading, handling and the car’s safety systems, and your insurer may need to be told.'],
      ['What does XL mean on a tyre?', 'XL stands for extra load. An XL or reinforced tyre is built to carry more weight than the standard version of the same size, so it has a higher load index.'],
      ['Does the speed rating matter if I never drive that fast?', 'Yes. The speed rating reflects how the tyre is built and how it copes with heat and load, not just its top speed. Fit tyres with at least the rating the car maker specifies.'],
      ['How can I tell how old my tyres are?', 'Look for the DOT code on the sidewall. Its last four digits show the week and year the tyre was made, so 2324 means week 23 of 2024.'],
    ],
    services: ['home-work-tyre-fitting', 'roadside-tyre-fitting', 'emergency-tyre-fitting'],
    about: ['Tyre size', 'Tyre markings', 'Car tyres'],
  },
];

module.exports = guides;
