const lessonBlocks = [
  {
    name: 'Vocabulary',
    title: 'Vocabulary Challenge',
    questions: [
      ['context', 'At the school clothes swap, I find a T-shirt for just £3. How would I describe its price?', 'cheap', ['expensive'], 'Cheap means something costs very little.'],
      ['photo', 'Which word best describes this look for a school awards ceremony?', 'smart', ['casual'], 'A jacket, shirt and tie make a smart outfit for a formal occasion.', ['smart-single.jpg', 'Navy blazer, white shirt and tie.']],
      ['choose', 'These shoes hurt my feet every time I walk. They are ___.', 'uncomfortable', ['comfortable', 'smart', 'old-fashioned'], 'If something hurts or feels unpleasant to wear, it is uncomfortable.'],
      ['photo', 'Which word best describes this everyday weekend outfit?', 'casual', ['smart'], 'A T-shirt, jeans and trainers make a relaxed, casual outfit.', ['casual-single.jpg', 'A teal T-shirt, jeans and white trainers.']],
      ['choose', 'This jacket costs £250. My whole budget is £30. It’s really ___.', 'expensive', ['cheap', 'tight', 'casual'], 'Expensive means it costs a lot of money.'],
      ['photo', 'There is a lot of room around the legs. How do these jeans fit?', 'baggy', ['tight'], 'Baggy clothes hang loosely and have extra room.', ['baggy-single.jpg', 'Blue jeans with very wide legs and loose fabric.']],
      ['context', 'These trainers are the latest trend. Everyone in my class wants a pair.', 'fashionable', ['old-fashioned', 'uncomfortable', 'smart'], 'Fashionable clothes are in style now.'],
      ['write', 'I usually wear jeans and a T-shirt at weekends. I like ___ clothes. (c…)', 'casual', [], 'Casual clothes are informal everyday clothes.'],
      ['photo', 'The fabric fits close to the legs. How do these jeans fit?', 'tight', ['baggy'], 'Tight clothes fit very close to the body.', ['tight-single.jpg', 'Dark jeans that fit closely from the waist to the ankles.']],
      ['context', 'For the school concert, the band needs neat, formal clothes.', 'smart', ['baggy', 'casual', 'cheap'], 'Smart clothes look neat and are suitable for a formal occasion.'],
      ['photo', 'My grandad wore this kind of shirt in the 1970s. It looks ___ to me now.', 'old-fashioned', ['fashionable'], 'Old-fashioned describes a style you associate with the past.', ['retro-single.jpg', 'Orange and brown patterned shirt with a wide pointed collar.']],
      ['write', 'These joggers are soft and easy to move in. They’re really ___. (c…)', 'comfortable', [], 'Comfortable clothes feel good to wear and move in.'],
      ['choose', 'This jacket is so small I can hardly move my arms. It’s too ___.', 'tight', ['baggy', 'comfortable', 'cheap'], 'Tight clothes press against your body and can be hard to move in.'],
      ['write', 'This hoodie is very loose and a few sizes bigger than I need. It’s ___. (b…)', 'baggy', [], 'Baggy means very loose.'],
      ['write', 'This style was popular years ago and looks dated now. It’s ___. (o…-f…)', 'old-fashioned', [], 'Old-fashioned means it looks like a style from an earlier time.']
    ]
  },
  {
    name: 'Grammar',
    title: 'Grammar Challenge',
    questions: [
      ['choose', 'On school days, I ___ a uniform. It’s one of our school rules.', 'wear', ['am wearing', 'wears'], 'Use Present Simple for a school routine. With I, use wear.', null, 'Present Simple — routines'],
      ['choose', 'Is that Max by the door? He ___ his new jacket. That’s him!', 'is wearing', ['wears', 'wear'], 'You are identifying what Max has on right now. Use is wearing.', null, 'Present Continuous — now'],
      ['write', 'My sister ___ (not like) tight jeans. She prefers loose ones.', 'doesn’t like', [], 'A preference takes Present Simple. Use doesn’t + like with she.', null, 'Present Simple — preferences', ['does not like']],
      ['write', 'It’s No Uniform Day. For this one day, we ___ (not wear) our school uniforms.', 'aren’t wearing', [], 'This is a temporary situation. Use aren’t + wearing with we.', null, 'Present Continuous — temporary situations', ['are not wearing', '’re not wearing']],
      ['choose', 'We’re inside the classroom. Why ___ sunglasses?', 'are you wearing', ['do you wear', 'you are wearing'], 'You are asking about this moment. Put are before you.', null, 'Present Continuous — questions'],
      ['write', 'What ___ (your best friend / usually / wear) at weekends?', 'does your best friend usually wear', [], 'Use does + subject + base verb to ask about a routine.', null, 'Present Simple — questions'],
      ['choose', 'Mum ___ clothes online each month. This is her favourite shop.', 'buys', ['is buying', 'buy'], 'For a regular action, use Present Simple. Mum buys.', null, 'Present Simple — third-person singular'],
      ['write', 'I’ll wait outside the changing room. Anna ___ (try on) a dress inside.', 'is trying on', [], 'She is in the middle of trying it on. Use is + trying on.', null, 'Present Continuous — now', ['’s trying on']],
      ['fix', 'Tom’s school has a uniform rule. “Tom wear a uniform on school days.”', 'Tom wears a uniform on school days.', ['Tom is wearing a uniform on school days.', 'Tom wear a uniform on school days.'], 'For this routine, add -s to wear with Tom.', null, 'Present Simple — third-person singular'],
      ['fix', 'You can see Mia putting on a jacket. “Mia putting on her jacket.”', 'Mia is putting on her jacket.', ['Mia puts on her jacket before school.', 'Mia are putting on her jacket.'], 'For an action in progress, use is + putting.', null, 'Present Continuous — be + -ing'],
      ['situation', 'At a party you see a friend in silver boots. Ask about the boots on their feet.', 'Why are you wearing silver boots?', ['Why do you wear silver boots?', 'Do you like silver boots?'], 'You are asking about the outfit you see right now.', null, 'Present Continuous — questions'],
      ['situation', 'Your friend wants to buy you a present. Tell them about your style in general.', 'I like casual clothes.', ['I’m wearing casual clothes.', 'I’m trying on casual clothes.'], 'Use Present Simple for what you like in general.', null, 'Present Simple — preferences'],
      ['fix', 'Leo always chooses trainers for PE. “Leo doesn’t wears boots for PE.”', 'Leo doesn’t wear boots for PE.', ['Leo is not wearing boots for PE.', 'Leo don’t wear boots for PE.'], 'After doesn’t, use the base form wear.', null, 'Present Simple — negatives'],
      ['situation', 'Your PE kit is in the wash. You’re borrowing your brother’s kit for this lesson.', 'I’m wearing my brother’s kit.', ['I borrow his kit every week.', 'I usually wear my own kit.'], 'Use Present Continuous for the temporary outfit you have on.', null, 'Present Continuous — temporary situations'],
      ['write', 'I can hear a zip. ___ (you / put on) your jacket?', 'Are you putting on', [], 'For a question about now, put are before you and use putting.', null, 'Present Continuous — questions']
    ]
  },
  {
    name: 'Mixed Practice',
    title: 'The No Uniform Day Challenge',
    questions: [
      ['choose', 'A: What do you usually wear to school?\nB: I usually wear a school uniform, but today I ___ baggy jeans.', 'am wearing', ['wear', 'am wear'], 'The uniform is the routine. The loose jeans are your temporary outfit today.', null, 'baggy · Present Continuous'],
      ['choose', 'A: Why are you buying those trainers?\nB: Because I ___ shoes that feel good to walk in.', 'like comfortable', ['am liking comfortable', 'like uncomfortable'], 'Like expresses a preference. Comfortable shoes feel good to wear.', null, 'comfortable · Present Simple preferences'],
      ['photo', 'Group chat · Sam: “Here’s a photo of Ella’s outfit at the awards ceremony. What is she wearing?”', 'She’s wearing a smart jacket.', ['She wears smart jackets every week.', 'She’s wearing a casual T-shirt.'], 'The photo shows a formal jacket she has on for this occasion.', ['smart-single.jpg', 'Navy blazer, white shirt and tie.'], 'smart · Present Continuous'],
      ['choose', 'A: Do you buy £150 trainers?\nB: No. I ___ trainers that cost that much.', 'don’t buy expensive', ['am not buying expensive', 'don’t buy cheap'], 'This is a general buying habit. Use don’t buy. £150 is expensive to the speaker.', null, 'expensive · Present Simple negatives'],
      ['choose', 'Message from Ana · “My normal jeans are too small to sit in. For today’s trip, I ___ jeans. These ones are loose.”', 'am not wearing tight', ['don’t wear tight', 'am not wearing baggy'], 'Ana describes today’s outfit. Tight jeans fit very closely. She is wearing loose ones.', null, 'tight · Present Continuous negatives'],
      ['situation', 'You’re looking for an outfit in your friend’s style. Ask what they normally wear when there’s no dress code.', 'Do you usually wear casual clothes?', ['Are you wearing casual clothes today?', 'Do you usually wear smart clothes to formal events?'], 'Ask about a habit with do you usually wear. Casual clothes suit informal settings.', null, 'casual · Present Simple questions'],
      ['photo', 'A friend sends a photo of their outfit for a 1970s party. Ask about the shirt they have on in the photo.', 'Are you wearing an old-fashioned shirt?', ['Do you wear old-fashioned shirts to school?', 'Are you wearing a school uniform?'], 'Use are you wearing for the outfit in the photo. The shirt is in an older style.', ['retro-single.jpg', 'Orange and brown patterned shirt with a wide pointed collar.'], 'old-fashioned · Present Continuous questions'],
      ['choose', 'A: Why does Sam go to the second-hand shop every Saturday?\nB: He ___ clothes there. His last T-shirt cost just £2.', 'buys cheap', ['is buying cheap', 'buys expensive'], 'A repeated action takes buys with he. Cheap clothes cost very little.', null, 'cheap · Present Simple routines'],
      ['photo', 'Text from Mika · “Movie night at my place. I changed into these soft clothes. Guess what I’m wearing!”', 'You’re wearing comfortable clothes.', ['You usually wear smart clothes.', 'You’re wearing uncomfortable shoes.'], 'The photo and message show what Mika has on for movie night. Soft clothes can feel comfortable.', ['cozy-single.jpg', 'A soft fleece hoodie, joggers and socks.'], 'comfortable · Present Continuous'],
      ['choose', 'A: Do you chase every trend?\nB: No, I ___ clothes just because everyone wants them.', 'don’t buy fashionable', ['am not buying fashionable', 'don’t buy uncomfortable'], 'This is a general choice. Fashionable means popular or in style now.', null, 'fashionable · Present Simple negatives']
    ]
  }
];
