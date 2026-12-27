window.OGE_CHRISTMAS = {
  blocks: [
    {
      id: 'listening', title: 'Listening', subtitle: 'A change of plan',
      instruction: 'Read the questions first. Listen twice. For short answers, write one word or a number.',
      audio: [
        { title: 'Track 1 · School notice', src: 'notice.m4a', text: 'Here is an update about Friday’s Christmas fair. We first planned to open the fair at three, but it will now begin at half past three. Come to the school hall. The gym is still too cold. If you have books to donate, leave them in the library before lunch. You can pay by card at most stalls, but the hot chocolate stall only takes cash.' },
        { title: 'Track 2 · Interview', src: 'interview.m4a', text: 'Maya is sixteen and lives near Perth. Her family usually eats Christmas lunch at home. Last year, however, they took their lunch to the beach because her cousins were visiting. They went early, before the sand got too hot. Maya liked the picnic, but her favourite part was playing a card game with her cousins afterwards. This year she wants to make the dessert herself.' },
        { title: 'Track 3 · Two speakers', src: 'speakers.m4a', text: 'Speaker A. We always bought crackers in the past, but last Christmas we decided to make them ourselves. Mine had a joke I wrote for my dad. Speaker B. I used to invite the whole street to our party. Last year I invited only my cousins. I was much less busy and could actually talk to everyone.' }
      ],
      questions: [
        { prompt: 'Track 1. What time will the fair actually start?', options: ['3:00', '3:30', '12:30'], answer: 1, explanation: 'Three was the old time. It will now begin at half past three.' },
        { prompt: 'Track 1. Where should students leave donated books?', answers: ['library', 'the library', 'school library', 'the school library'], explanation: 'The hall is for the fair. Take the books to the library.' },
        { prompt: 'Track 1. How must customers pay for hot chocolate?', answers: ['cash', 'by cash', 'in cash'], explanation: 'The hot chocolate stall only takes cash, even though other stalls take cards.' },
        { prompt: 'Track 2. Why did the family eat at the beach last year?', options: ['Their cousins were visiting.', 'Their oven was broken.', 'They always have lunch there.'], answer: 0, explanation: 'Maya’s cousins were visiting. The family usually eats at home.' },
        { prompt: 'Track 2. What did Maya enjoy most?', options: ['Swimming', 'Making dessert', 'Playing cards'], answer: 2, explanation: 'She liked the picnic, but the card game was her favourite part.' },
        { prompt: 'Track 2. Complete the note: This year Maya wants to make the ___.', answers: ['dessert', 'the dessert'], explanation: 'The final sentence says what she plans to make this year.' },
        { prompt: 'Track 3. Match Speaker A to the best heading.', options: ['A quieter celebration', 'A handmade holiday surprise', 'A last-minute change of venue'], answer: 1, explanation: 'Speaker A made a cracker and put a personal joke inside.' },
        { prompt: 'Track 3. Match Speaker B to the best heading.', options: ['A quieter celebration', 'A handmade holiday surprise', 'A last-minute change of venue'], answer: 0, explanation: 'Speaker B invited fewer guests and had more time to talk.' }
      ]
    },
    {
      id: 'reading', title: 'Reading', subtitle: 'Two Christmas traditions',
      instruction: 'Read both texts. For True, False or Not stated, look for evidence. Choose False only when the text says the opposite.',
      passages: [
        { title: 'A · A surprise at the table', text: 'At many British Christmas meals, you may find a brightly wrapped paper tube beside each plate. This is a Christmas cracker. Two people pull the ends, and the cracker opens with a pop. Inside there may be a small gift, a joke and a paper crown. Some guests put on the crown while they eat.\n\nThe tradition goes back to Tom Smith, a London confectioner in the nineteenth century. His idea grew out of the way sweets were wrapped. The familiar surprise inside the cracker became part of the celebration.' },
        { title: 'B · Christmas in the Australian summer', text: 'In Australia, Christmas comes in summer. Some families celebrate outdoors, for example at the beach or beside a river. In Western Australia, seafood such as prawns may be part of the meal. Other families stay at home or eat a roast. There is no single Christmas menu for the whole country.\n\nSummer weather does not rule out winter decorations. A street in Perth might have lights, models of reindeer and even a snowman made from artificial snow.' }
      ],
      questions: [
        { passage: 0, prompt: 'Text A. Choose the best heading.', options: ['How to make a Christmas dinner', 'A festive surprise from a paper tube', 'Why people give sweets at school'], answer: 1, explanation: 'The text explains how a cracker works, what is inside and where it came from.' },
        { passage: 1, prompt: 'Text B. Where can you find an answer to “Can Christmas decorations show snow in a hot place?”', options: ['Paragraph 1', 'Paragraph 2', 'Neither paragraph'], answer: 1, explanation: 'Paragraph 2 mentions an artificial snowman in Perth.' },
        { passage: 0, prompt: 'Text A. A cracker can contain something that people wear.', options: ['True', 'False', 'Not stated'], answer: 0, explanation: 'The text mentions a paper crown and says some guests put it on.' },
        { passage: 1, prompt: 'Text B. All families in Australia eat the same Christmas meal.', options: ['True', 'False', 'Not stated'], answer: 1, explanation: 'The text explicitly says that there is no single menu for the whole country.' },
        { passage: 0, prompt: 'Text A. Tom Smith opened his first shop in December.', options: ['True', 'False', 'Not stated'], answer: 2, explanation: 'The text gives a city and a century, but no opening date.' },
        { passage: 1, prompt: 'Text B. The passage gives the price of seafood at Christmas.', options: ['True', 'False', 'Not stated'], answer: 2, explanation: 'It mentions prawns as food, but gives no prices.' }
      ]
    },
    {
      id: 'grammar', title: 'Grammar', subtitle: 'Christmas grammar traps',
      instruction: 'Use the word in capitals to complete the sentence. Check the time clue and the subject before you answer.',
      questions: [
        { prompt: 'Yesterday the children ___ their cards to the fair. BRING', answers: ['brought'], explanation: 'Yesterday signals the Past Simple. Bring → brought.' },
        { prompt: 'This is the ___ present I have ever made. GOOD', answers: ['best'], explanation: 'The pattern “the ... I have ever” needs the superlative. Good → best.' },
        { prompt: 'The gingerbread figure had a smile made of little sugar ___. TOOTH', answers: ['teeth'], explanation: 'Use the irregular plural: tooth → teeth. This practises the same form as variant 1 of the OGE bank.' },
        { prompt: 'When I arrived, my friends ___ the hall. DECORATE', answers: ['were decorating'], explanation: 'The decorating was in progress when I arrived. Use the Past Continuous.' },
        { prompt: 'Last Friday, the presents ___ by the volunteers. WRAP', answers: ['were wrapped'], explanation: 'The presents received the action. Last Friday and the plural subject give “were wrapped”.' },
        { prompt: 'This winter, our club has already ___ three parcels to the charity. SEND', answers: ['sent'], explanation: 'After has, use the past participle: send → sent.' }
      ]
    },
    {
      id: 'word-formation', title: 'Word formation', subtitle: 'Build the right word',
      instruction: 'Read the whole sentence and decide which part of speech is missing. Change the word in capitals.',
      questions: [
        { prompt: 'The winter fair is an annual ___. CELEBRATE', answers: ['celebration'], explanation: '“An annual” needs a singular noun. Celebrate → celebration.' },
        { prompt: 'The team decorated the hall very ___. CAREFUL', answers: ['carefully'], explanation: 'The gap describes the action. Use the adverb carefully.' },
        { prompt: 'With its lights on, the little school hall looked very ___. IMPRESS', answers: ['impressive'], explanation: 'After looked very, use an adjective. Impress → impressive. This form also appears in variant 1 of the OGE bank.' },
        { prompt: 'The children were pleased with their three handmade ___. DECORATE', answers: ['decorations'], explanation: 'The sentence refers to the things the children made. Use the plural noun decorations.' },
        { prompt: 'Your kindness was ___ to the whole team. HELP', answers: ['helpful'], explanation: 'After was, use an adjective describing the kindness: helpful.' }
      ]
    }
  ]
};
