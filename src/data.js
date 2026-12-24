window.ACT_DATA = {
  intro: 'Work through these two realistic first aid scenarios. As each situation unfolds, decide how you’ll assess the situation, call for help if needed and treat according to what you find.',
  minutes: 'About 7 minutes',

  people: {
    you1: { name: 'You', label: 'You · Alex' }, you2: { name: 'You', label: 'You · Candice' },
    cyclist: { name: 'Cyclist' }, red: { name: 'Man in the red jacket' },
    cindy: { name: 'Cindy' }, byron: { name: 'Byron' }, ben: { name: 'Ben' }, aed: { name: 'AED' },
  },

  layout: {
    s1_pano: { toast: 'tl' }, s1_safe: { toast: 'bl' }, s1_pov: { toast: 'bl' }, s1_pov_care: { toast: 'bl' }, s1_phone: { toast: 'tl' }, s1_stay: { toast: 'tr' },
    s1_coffee: { toast: 'bl' }, s1_bottle: { toast: 'tl' }, s1_clean: { toast: 'tr' }, s1_bandage: { toast: 'tr' }, s1_kit: { toast: 'tl' },
    s1_tasks: { toast: 'bl' }, s1_tasks_nored: { toast: 'tr' },
    s2_pano: { toast: 'tl' }, s2_safe: { toast: 'tl' }, s2_tap: { toast: 'tr' },
    s2_family: { toast: 'bl' }, s2_family_call: { toast: 'bl' }, s2_family_nobyron: { toast: 'bl' }, s2_family_noben: { toast: 'bl' },
    s2_family_call_nobyron: { toast: 'bl' }, s2_family_call_noben: { toast: 'bl' }, s2_family_cindy: { toast: 'bl' },
    s2_cindy: { toast: 'bl' }, s2_byron: { toast: 'bl' }, s2_ben: { toast: 'bl' },
    s2_tilt: { toast: 'tr' }, s2_look: { toast: 'tr', counter: [82, 14] }, s2_cpr: { toast: 'tr' }, s2_aed: { toast: 'trs', say: 'right' },
  },

  panos: { s1_pano: { ratio: 2912 / 1440, zoom: 1.15, y: 0.45, start: 1 }, s2_pano: { ratio: 2912 / 1440, zoom: 1.15, y: 0.45, start: 1 } },

  alt: {
    s1_pano: 'Looking around the street: the cafe and sidewalk on the left; in the bike lane, between the curb and the white line, the cyclist sits beside the open passenger door of a car parked just past the line, with broken glass on the ground; the passenger sits inside with his hand over his mouth; further up, a silver car drives toward you in the travel lane, and a dark car drives away on the far side of the yellow line.',
    s2_pano: 'Looking around the kitchen: Cindy and Byron at the open patio doors on the left; Fiona lying still on the floor by the island with cake batter spilled beside her; Ben standing in the kitchen; a pot simmering on a lit burner, with a blue tea towel on the oven handle, on the right.',
    s1_c1: 'Walking down a sunny city street. A cyclist rides toward you in the bike lane, past a row of parked cars.',
    s1_c2: 'The passenger door of a parked car swings open right in front of the cyclist. The passenger sits inside, beside the open door.',
    s1_safe: 'The cyclist now sits on the grass by the sidewalk, away from traffic, with her bike against a tree beside her. The car is parked behind her, past the bike lane, with the passenger inside on his phone.',
    s1_pov: 'The cyclist sits on the grass and looks up at you, holding her scraped knee. Behind her, the car is parked past the bike lane, with the passenger inside on his phone.',
    s1_pov_care: 'The cyclist sits on the grass and looks up at you, holding her scraped knee. Behind her, the car is parked past the bike lane, with the passenger inside on his phone.',
    s1_tasks: 'The cyclist sits on the grass. A man in a red jacket has stopped beside the cafe to help. The car is parked up the street, with the passenger inside on his phone.',
    s1_tasks_nored: 'The man in the red jacket has gone into the cafe. The cyclist waits on the grass. The car is still parked up the street.',
    s1_coffee: 'The man in the red jacket opens the cafe door.',
    s1_phone: 'The cyclist sits on the grass to the right of the tree and her bike, and calls her partner. The car is still parked just up the street, past the bike lane.',
    s1_bottle: 'You take the water bottle from the cyclist’s bike.',
    s1_clean: 'You pour clean water over the scrape on her left knee.',
    s1_kit: 'The man in the red jacket comes back with a first aid kit and hands it to you.',
    s1_bandage: 'Wearing gloves, you wrap a bandage around her left knee. Her left hand is already dressed.',
    s1_stay: 'You stay beside the cyclist and talk with her. Her left knee and left hand are bandaged. Up the street, the car is still parked past the bike lane, and a silver car drives toward you.',
    s2_bbq: 'A sunny backyard barbecue. Neighbours chat on the patio by the open kitchen doors.',
    s2_safe: 'The spill is covered with the tea towel and the stove is off. Fiona lies on the floor.',
    s2_tap: 'You tap Fiona’s shoulders. Her eyes stay closed.',
    s2_family: 'Cindy and Byron stand by the fridge, and Ben is beside them.',
    s2_family_call: 'Cindy is on the phone. Byron and Ben wait beside her.',
    s2_family_nobyron: 'Byron has run out. Cindy and Ben wait by the fridge.',
    s2_family_noben: 'Ben has gone to the front door. Cindy and Byron wait by the fridge.',
    s2_family_call_nobyron: 'Cindy is on the phone. Byron has run out. Ben waits beside her.',
    s2_family_call_noben: 'Cindy is on the phone. Ben has gone to the front door. Byron waits beside her.',
    s2_family_cindy: 'Byron and Ben have gone. Cindy waits by the fridge.',
    s2_cindy: 'Cindy takes her phone out of her purse and calls 911.',
    s2_byron: 'Byron runs to the outdoor AED cabinet, marked SaveStation, on the front of the house next to the garage.',
    s2_ben: 'Ben has opened the front door and looks out to the street.',
    s2_tilt: 'Your view from directly above: one hand on Fiona’s forehead, two fingertips under the bony tip of her chin, tilting her head well back.',
    s2_look: 'Your view with your cheek just above Fiona’s mouth and nose, looking down along her body while you watch her chest for any rise.',
    s2_cpr: 'Your view from directly above: the heel of one hand on the centre of Fiona’s chest, your other hand on top with the fingers laced, arms straight.',
    s2_aed: 'Your view from directly above: you keep pushing on the centre of Fiona’s chest while Byron kneels by her head, sets the AED on the floor beside her and presses its power button.',
  },

  scenes: [
    {
      n: 1, id: 's1', title: 'A cyclist and a car door', kind: 'On a city street', thumb: 's1_pano', thumbPos: '48% 60%', ambience: 'amb_street',
      endTitle: 'Great Job! You took charge and took ACTion.',
      cold: [
        { n: 'You are walking down a city street when a parked vehicle’s door suddenly opens into the path of a passing cyclist.',
          shots: [{ img: 's1_c1', cam: { o: [55, 55], s: [1, 1.12] } }, { at: 0.5, img: 's1_c2', cam: { o: [45, 55], s: [1.04, 1.16] } }] },
        { n: 'The cyclist collides with the door and falls to the ground.',
          shots: [{ img: 's1_pano', sfx: 'crash_bike', fx: 'shake', cam: { o: [50, 62], s: [1.16, 1] } }] },
      ],
      steps: [
        {
          type: 'choice', act: 'A', pano: 's1_pano', lookAround: 1, auto: true, obj: 'What should you do?',
          lookFb: 'Good instinct. You’re already checking the scene for hazards.',
          ask: 'As a first aider, what is your first priority?',
          options: [
            { label: 'Run over and help the cyclist', tone: 'try', fb: 'Stop for a second first. If you get hurt too, you can’t help anyone.' },
            { label: 'Check that the scene is safe', ok: true, fb: 'Right. A quick look around keeps you from getting hurt too.' },
            { label: 'Call 911 right away', tone: 'near', fb: 'Not yet. Check the scene and the person first. This may be minor.' },
          ],
        },
        {
          type: 'hazards', act: 'A', pano: 's1_pano', obj: 'Select the hazards',
          n: ['Before helping, take a moment to assess the scene. Look for hazards that could place you, the person, or others at risk.'],
          ask: 'Select the hazards.',
          hint: 'Look at the ground around the cyclist, and at what’s moving on the road.',
          spots: [
            { hazard: true, label: 'Broken glass', r: [48.5, 65.5, 12.2, 25], tagAt: [56, 62], hint: 'Now look at the ground around the cyclist.' },
            { hazard: true, label: 'Moving traffic', r: [81.5, 36, 9.5, 15], tagAt: [86, 54],  hint: 'Now look at what’s moving on the road.' },
            { label: 'The coffee shop', r: [0, 5, 29, 45] },
            { label: 'The planter', r: [0, 32, 8, 22] },
            { label: 'The passenger', r: [62.5, 34, 9, 13] },
          ],
          foundFb: 'Good job! You noticed the broken glass and traffic, both of which can bring harm to you and others.',
          afterPan: 0.41,
          afterZoom: { o: [41, 68], s: 1.32 },
          after: [
            { who: 'you1', text: 'Hi, I’m Alex, I know first aid. Can I help you?' },
            { who: 'cyclist', text: 'Yes, I’m okay. I just bumped my knee.', at: [52, 40, 'l'] },
            { who: 'you1', text: 'Are you able to move over here to the grass by the sidewalk, away from traffic?' },
          ],
          afterImg: 's1_safe',
          ok: 'Great! You moved to an area that was safe for yourself and the cyclist.',
        },
        {
          type: 'approach', act: 'A', img: 's1_safe', obj: 'Go to the cyclist',
          ask: 'Now go over to the cyclist and begin your assessment.',
          target: [32, 22, 30, 74], targetLabel: 'The cyclist, sitting on the grass',
          pov: 's1_pov', povCam: { o: [42, 0], s: [1, 1.05] },
          lines: [
            { who: 'you1', text: 'Does anywhere else hurt?' },
            { who: 'cyclist', text: 'No, nothing else hurts, but it looks like I scraped my hand too.', at: [52, 18, 'l'] },
          ],
          ok: 'The cyclist is alert, responsive, and has only minor injuries.', okTitle: 'What you know now',
        },
        {
          type: 'assign', act: 'C', img: 's1_tasks', obj: 'Give each person a task',
          ask: 'A man has stopped to help. Give him and the cyclist each a task.',
          people: [
            {
              id: 'red', name: 'Man in the red jacket', sub: 'By the coffee shop', portrait: 'p_red', leaves: true, r: [38, 5, 16, 84], btnAt: [55, 30, 'l'],
              lines: [
                { who: 'you1', text: 'Hi Sir, thanks for stopping to help. Could you please ask the coffee shop if they have a first aid kit? I’ll stay here with her.' },
                { who: 'red', text: 'Got it. I’ll be right back.', at: [53, 9, 'l'] },
              ],
              then: 's1_coffee',
            },
            {
              id: 'cyclist', name: 'The cyclist', sub: 'Has her phone', portrait: 'p_cyclist', r: [9, 38, 27, 60], btnAt: [22, 32, 'c'],
              lines: [
                { who: 'you1', text: 'Is there anyone you can call to pick you up?' },
                { who: 'cyclist', text: 'Yes, I’ll give my partner a call.', at: [15, 20, 'b'] },
              ],
              then: 's1_phone',
            },
          ],
          base: { '': 's1_tasks', red: 's1_tasks_nored', cyclist: 's1_tasks' },
          ok: 'Nice job taking charge. This was not a 911 call, but you did help to ensure she called her partner to pick her up.',
        },
        {
          type: 'treat', act: 'T', img: 's1_pov_care', obj: 'Provide Care',
          n: ['The cyclist remains responsive.'],
          ask: 'What should you do next?',
          actions: [
            { id: 'clean', label: 'Clean the wounds', pre: 's1_bottle', img: 's1_clean', cam: { o: [60, 55], s: [1, 1.08] } },
            { id: 'band', label: 'Bandage wounds', pre: 's1_kit', img: 's1_bandage', cam: { o: [55, 55], s: [1, 1.08] }, needs: 'clean', early: 'Clean the wounds first, so dirt isn’t trapped under the bandage.' },
            { id: 'comf', label: 'Stay with them and keep them comfortable', img: 's1_stay', imgNeeds: 'band', needs: 'band', early: 'Bandage the wounds first. Then stay with them and keep them comfortable.', lines: [{ who: 'you1', text: 'I’m going to stay with you until your partner gets here. Make sure to wash your wounds well with soap and water once you get home.' }] },
          ],
          ok: 'Awesome, you provided treatment for a basic wound and stayed with the cyclist until their partner arrived.',
        },
      ],
    },

    {
      n: 2, id: 's2', title: 'Backyard Barbecue', kind: 'At a neighbour’s house',
      thumb: 's2_pano', thumbPos: '50% 70%', ambience: null,
      endTitle: 'Well done! You demonstrated how to take ACTion in the right order!',
      endNote: 'You’ll learn how to perform CPR and use an AED in upcoming modules. For now, let’s continue to the next lesson.',
      cold: [
        { n: 'You are attending a barbecue at a neighbour’s house.',
          shots: [{ img: 's2_bbq', cam: { o: [40, 50], s: [1.12, 1] } }] },
        { n: 'While talking with other guests in the backyard, you hear someone calling for help.',
          shots: [{ img: 's2_bbq', keep: true }, { at: 0.55, img: 's2_bbq', keep: true, cam: { o: [62, 40], s: [1, 1.18] } }],
          lines: [{ who: 'ben', name: 'From the kitchen', sfx: 'crash_kitchen', sfxWait: 1700, text: 'Help! Help!', tag: '[shouting from inside the house, panicked]', at: [55, 16, 'b'] }] },
        { n: 'You rush into the kitchen and find Fiona lying motionless on the floor.',
          shots: [{ img: 's2_pano', cam: { o: [50, 66], s: [1, 1.16] } }] },
      ],
      steps: [
        {
          type: 'choice', act: 'A', pano: 's2_pano', lookAround: 1, auto: true, obj: 'What should you do?',
          lookFb: 'Good instinct. You’re already checking the scene for hazards.',
          ask: 'As a first aider, what is your first priority?',
          options: [
            { label: 'Run straight to Fiona', tone: 'try', fb: 'Check the scene for hazards first. Your safety is most important.' },
            { label: 'Call 911 right away', tone: 'near', fb: 'You’ll need 911, but check the scene first. It only takes a moment.' },
            { label: 'Check the scene for hazards', ok: true, fb: 'Right! Your safety is always the first priority.' },
          ],
        },
        {
          type: 'hazards', act: 'A', pano: 's2_pano', obj: 'Select the hazards',
          n: ['Before approaching, assess the scene for your safety.'],
          ask: 'Select the hazards.',
          hint: 'Look at the floor near Fiona, and at the stove.',
          spots: [
            { hazard: true, label: 'Spilled batter', r: [36, 73, 27, 22], tagAt: [36, 66.2], inset: 's2_towel', insetAt: [36.1, 24.8], insetAlt: 'The tea towel from the oven handle is placed over the spill.', insetNote: 'Prevent slips and falls',
              hint: 'Now look at the floor near Fiona.' },
            { hazard: true, label: 'Pot on the stove', r: [79, 30, 20, 14], tagAt: [80, 45], inset: 's2_stove', insetAt: [83.3, 52.2], insetAlt: 'The stove is turned off and the pot is moved back.', insetNote: 'Prevent accidental burns',
              hint: 'Now look at the stove.' },
            { label: 'The bar stools', r: [21, 46, 18, 26] },
            { label: 'The barbecue outside', r: [3, 29, 6, 17] },
            { label: 'Ben', r: [54, 8, 14, 56] },
          ],
          afterImg: 's2_safe',
          ok: 'Nice! Noticing the spilled batter and pot on the stove can prevent further injury to you and others.',
        },
        {
          type: 'approach', act: 'A', img: 's2_safe', obj: 'Go to Fiona',
          ask: 'Now go to Fiona and begin your assessment.',
          target: [41, 50, 52, 34], targetLabel: 'Fiona, lying on the floor',
          pov: 's2_tap', povCam: { o: [50, 45], s: [1, 1.1] },
          lines: [{ who: 'you2', text: 'Fiona! It’s Candice. Can I help you? Can you hear me?' }],
          note: 'No response from Fiona.',
        },
        {
          type: 'assign', act: 'C', img: 's2_family', obj: 'Give each person a task', numbered: true,
          n: ['Immediate action is needed.'],
          ask: 'Cindy and Byron have come in to help, and Ben is here too. Give each person a task.',
          people: [
            {
              id: 'cindy', name: 'Cindy', sub: '', portrait: 'p_cindy', r: [30, 9, 15, 75], btnAt: [30, 42, 'r'],
              lines: [
                { who: 'you2', text: 'Cindy, call 911. Tell them we have someone unresponsive and get back to me. Do you understand?' },
                { who: 'cindy', text: 'Yes. Calling 911 now.', at: [31, 21, 'r'] },
              ],
              then: 's2_cindy',
            },
            {
              id: 'byron', name: 'Byron', sub: '', portrait: 'p_byron', leaves: true, r: [46, 7, 14, 76], btnAt: [53, 62, 'c'],
              lines: [
                { who: 'you2', text: 'Byron, go get the AED from the outdoor SaveStation at the MacEwan’s house and bring it back to me. Do you understand?' },
                { who: 'byron', text: 'Got it. I’m going!', at: [56, 19, 'l'] },
              ],
              then: 's2_byron',
            },
            {
              id: 'ben', name: 'Ben', sub: '', portrait: 'p_ben', leaves: true, r: [62, 5, 17, 78], btnAt: [79, 42, 'l'],
              lines: [
                { who: 'you2', text: 'Ben, go unlock the front door and flag down first responders when they arrive. Do you understand?' },
                { who: 'ben', text: 'Yes. I’ll watch for them out front.', at: [74, 13, 'l'], w: 300 },
              ],
              then: 's2_ben',
            },
          ],
          base: {
            '': 's2_family', cindy: 's2_family_call', byron: 's2_family_nobyron', ben: 's2_family_noben',
            'byron,cindy': 's2_family_call_nobyron', 'ben,cindy': 's2_family_call_noben', 'ben,byron': 's2_family_cindy',
          },
          ok: 'Great job! Make sure to ask each person you assign a task to whether they understand, and to report back to you.',
        },
        {
          type: 'treat', act: 'T', img: 's2_tap', obj: 'Provide Care',
          n: ['Fiona remains unresponsive on the floor.'],
          ask: 'What should you do next?',
          actions: [
            { id: 'breath', label: 'Check breathing', pre: 's2_tilt', preCam: { o: [40, 45], s: [1, 1.06] }, preHold: 2600, img: 's2_look', cam: { o: [50, 60], s: [1, 1.05] }, counter: 5, counterSfx: 'agonal', lines: [{ who: 'you2', text: 'I don’t see or hear any normal breathing, just gasping. I’m going to start CPR.', sayTop: true, sayRight: true }] },
            { id: 'cpr', label: 'Start CPR', img: 's2_cpr', cam: { o: [50, 60], s: [1, 1.06] }, needs: 'breath', early: 'Check her breathing for 5 to 10 seconds first.', note: 'Push hard and fast in the centre of the chest.', hold: 3200, loop: 'cpr_beat' },
          ],
          then: [
            { who: 'nar', text: 'Moments later, Byron runs back in with the AED.', img: 's2_aed', cam: { o: [50, 5], s: [1, 1.05] }, hold: 1200 },
            { who: 'you2', text: 'Byron, open the AED and turn it on and follow its prompts.', sfx: 'aed_on' },
            { who: 'aed', text: 'Attach pads to person’s bare chest.', at: [57, 32, 'b'] },
          ],
          okTitle: 'ACT complete',
          ok: 'You assessed the scene, you had 911 called, and you started treatment.',
        },
      ],
    },
  ],

  concerns: {
    title: 'Common first aider concerns',
    ask: 'Select each concern to hear how we answer it.',
    items: [
      {
        id: 'c1', from: 'The cyclist', img: 's1_pov', pos: '50% 12%', cam: { o: [62, 62], s: [1, 1.2] }, voice: 'you1', thought: 'What if I catch something?',
        n: ['The risk of catching a disease is low. We’ll cover how to protect yourself using PPE, including gloves and masks, and you’ll practice safe glove removal in class.'],
      },
      {
        id: 'c2', from: 'The cyclist', img: 's1_safe', pos: '50% 22%', cam: { o: [40, 45], s: [1, 1.14] }, voice: 'you1', thought: 'What if I get sued?',
        text: [
          'Good Samaritan laws protect people who provide reasonable emergency assistance.',
          'These laws exist in every province and territory across Canada. They protect first aiders who step in and provide first aid to the best of their ability.',
          'You are protected if you:',
        ],
        list: ['Stay within your training.', 'Get consent when possible.', 'Use common sense.'],
        link: { text: 'Learn more about the Good Samaritan laws in your province or territory.', href: 'https://actionfirstaid.ca/pages/regulations' },
        n: [
          'Good Samaritan laws protect people who provide reasonable emergency assistance.',
          'These laws exist in every province and territory across Canada. They protect first aiders who step in and provide first aid to the best of their ability.',
          'You are protected if you stay within your training, get consent when possible, and use common sense.',
          'Learn more about the Good Samaritan laws in your province or territory.',
        ],
      },
      {
        id: 'c3', from: 'The neighbour', img: 's2_cpr', pos: '50% 30%', cam: { o: [50, 55], s: [1, 1.16] }, voice: 'you2', thought: 'What if I hurt her and make it worse?',
        n: [
          'Worried about making things worse? That’s normal. Fear, stress, and self-doubt are common barriers to helping.',
          'This course will give you the skills and confidence to take action. Stay within your training and provide the care you can. Your actions can make a difference.',
        ],
      },
    ],
  },
};
