/* Pet Voices – animal catalogue, emotions and phrase banks.
   Phrase profile keys (all optional):
     p: pitch  l|m|h  (relative to the animal's typical pitch)
     d: length s|l    (short < ~0.6s active sound, long > ~1.4s)
     b: bursts 1|f|m  (one sound, a few (2-3), many (4+))
     c: contour r|f|x (rising, falling, flat)
     v: volume q|L    (quiet, loud)
     t: tone   o|n    (tonal / clear vs noisy / rough)
     s: steady y      (very steady envelope, e.g. purring)
   a: age bias  baby|senior  (phrase is favoured for that age group) */
(function () {
  const EMOTIONS = {
    content:      { label: 'Content',      color: '#7ccf9a', glow: '#bff0cf', icon: '😌' },
    playful:      { label: 'Playful',      color: '#f58fbf', glow: '#ffd1e6', icon: '🎾' },
    excited:      { label: 'Excited',      color: '#f7a440', glow: '#ffe0a8', icon: '🤩' },
    curious:      { label: 'Curious',      color: '#3fbfb5', glow: '#b5ece7', icon: '🧐' },
    hungry:       { label: 'Hungry',       color: '#e8b923', glow: '#fff0b0', icon: '🍽️' },
    affectionate: { label: 'Loving',       color: '#ff8c8c', glow: '#ffd4d4', icon: '💕' },
    anxious:      { label: 'Anxious',      color: '#6aa6ea', glow: '#c9e0ff', icon: '😟' },
    scared:       { label: 'Scared',       color: '#9b7be0', glow: '#ddd0ff', icon: '😨' },
    angry:        { label: 'Upset',        color: '#e5534b', glow: '#ffc4bf', icon: '😠' },
    alert:        { label: 'Alert',        color: '#5c6bd6', glow: '#ccd2ff', icon: '👀' }
  };

  const DOG_BREEDS = ['Mixed breed','Labrador Retriever','Golden Retriever','German Shepherd','French Bulldog','Bulldog','Poodle','Beagle','Rottweiler','Dachshund','Yorkshire Terrier','Boxer','Siberian Husky','Shih Tzu','Chihuahua','Pomeranian','Border Collie','Australian Shepherd','Cavalier King Charles Spaniel','Cocker Spaniel','Pug','Maltese','Great Dane','Doberman','Bernese Mountain Dog','Shiba Inu','Corgi','Miniature Schnauzer','Jack Russell Terrier','Boston Terrier','Havanese','Bichon Frise','Pit Bull / Staffie','Basset Hound','Greyhound','Whippet','Akita','Samoyed','Alaskan Malamute','Labradoodle','Goldendoodle','Cockapoo','Weimaraner','Vizsla','Newfoundland','Saint Bernard','West Highland Terrier','Papillon','Lhasa Apso','Bloodhound'];
  const CAT_BREEDS = ['Domestic shorthair','Domestic longhair','Mixed breed','Siamese','Persian','Maine Coon','Ragdoll','British Shorthair','Bengal','Sphynx','Abyssinian','Scottish Fold','Russian Blue','Birman','Oriental Shorthair','Norwegian Forest Cat','Devon Rex','Cornish Rex','Burmese','Tonkinese','Exotic Shorthair','Savannah','American Shorthair','Siberian','Turkish Angora','Himalayan','Bombay','Manx','Ragamuffin','Balinese'];
  const BIRD_TYPES = ['Budgie / Parakeet','Cockatiel','Parrot (African Grey)','Parrot (Amazon)','Macaw','Cockatoo','Conure','Lovebird','Parrotlet','Lorikeet','Eclectus','Canary','Finch','Zebra Finch','Dove','Myna','Quaker Parrot','Caique','Pionus','Other bird'];

  /* group = phrase bank; pitch = typical fundamental (Hz); mascot = SVG recipe */
  const ANIMALS = [
    { id:'dog', name:'Dog', emoji:'🐶', cat:'Pets', group:'dog', pitch:480, typeLabel:'Breed', types:DOG_BREEDS, mascot:{body:'#f2c28b', accent:'#c98b55', ears:'floppy', snout:'dog'} },
    { id:'cat', name:'Cat', emoji:'🐱', cat:'Pets', group:'cat', pitch:650, typeLabel:'Breed', types:CAT_BREEDS, mascot:{body:'#f7b27a', accent:'#e08a4c', ears:'pointy', snout:'cat', whiskers:true} },
    { id:'bird', name:'Pet bird', emoji:'🦜', cat:'Pets', group:'bird', pitch:2600, typeLabel:'Species / type', types:BIRD_TYPES, mascot:{body:'#8fd6a8', accent:'#4fb37a', ears:'tuft', snout:'beak'} },
    { id:'guinea', name:'Guinea pig', emoji:'🐹', cat:'Small pets', group:'guinea', pitch:1400, typeLabel:'Breed', types:['American','Abyssinian','Peruvian','Teddy','Skinny pig','Silkie','Rex','Mixed'], mascot:{body:'#e8c39e', accent:'#b07c4f', ears:'round', snout:'rodent'} },
    { id:'rabbit', name:'Rabbit', emoji:'🐰', cat:'Small pets', group:'rabbit', pitch:900, typeLabel:'Breed', types:['Holland Lop','Netherland Dwarf','Mini Rex','Lionhead','Flemish Giant','Dutch','English Lop','Mixed'], mascot:{body:'#f1e6f3', accent:'#d7b8dc', ears:'bunny', snout:'rodent'} },
    { id:'hamster', name:'Hamster', emoji:'🐹', cat:'Small pets', group:'smallpet', pitch:2500, typeLabel:'Type', types:['Syrian','Dwarf Campbell','Winter White','Roborovski','Chinese'], mascot:{body:'#f4d2a1', accent:'#d9a560', ears:'round', snout:'rodent'} },
    { id:'gerbil', name:'Gerbil', emoji:'🐭', cat:'Small pets', group:'smallpet', pitch:2500, typeLabel:'Type', types:['Mongolian','Fat-tailed','Other'], mascot:{body:'#e9c79c', accent:'#bf9461', ears:'round', snout:'rodent'} },
    { id:'rat', name:'Rat', emoji:'🐀', cat:'Small pets', group:'smallpet', pitch:2200, typeLabel:'Type', types:['Fancy rat','Dumbo','Rex','Hairless','Other'], mascot:{body:'#d9d3dc', accent:'#a99fae', ears:'round', snout:'rodent', whiskers:true} },
    { id:'mouse', name:'Mouse', emoji:'🐭', cat:'Small pets', group:'smallpet', pitch:3000, typeLabel:'Type', types:['Fancy mouse','Other'], mascot:{body:'#e4e0e8', accent:'#b7b0bf', ears:'round', snout:'rodent', whiskers:true} },
    { id:'chinchilla', name:'Chinchilla', emoji:'🐭', cat:'Small pets', group:'smallpet', pitch:1600, typeLabel:'Colour / type', types:['Standard grey','Beige','White','Ebony','Violet'], mascot:{body:'#cfd3dc', accent:'#9aa1b0', ears:'round', snout:'rodent', whiskers:true} },
    { id:'ferret', name:'Ferret', emoji:'🦦', cat:'Small pets', group:'ferret', pitch:1000, typeLabel:'Colour / type', types:['Sable','Albino','Champagne','Silver','Cinnamon'], mascot:{body:'#e6d2b5', accent:'#8a6a4b', ears:'round', snout:'cat', mask:true} },
    { id:'hedgehog', name:'Hedgehog', emoji:'🦔', cat:'Small pets', group:'smallpet', pitch:900, typeLabel:'Type', types:['African pygmy','Other'], mascot:{body:'#f0dcc0', accent:'#9b7a5a', ears:'round', snout:'rodent', spikes:true} },
    { id:'chicken', name:'Chicken / Hen', emoji:'🐔', cat:'Farm & poultry', group:'hen', pitch:500, typeLabel:'Breed', types:['Rhode Island Red','Leghorn','Plymouth Rock','Orpington','Silkie','Sussex','Australorp','Bantam','Wyandotte','Mixed'], mascot:{body:'#fff3e2', accent:'#e9cfa6', ears:'none', snout:'beak', comb:true} },
    { id:'rooster', name:'Rooster', emoji:'🐓', cat:'Farm & poultry', group:'rooster', pitch:600, typeLabel:'Breed', types:['Rhode Island Red','Leghorn','Plymouth Rock','Orpington','Silkie','Bantam','Mixed'], mascot:{body:'#f6c39b', accent:'#d9703c', ears:'none', snout:'beak', comb:true, big:true} },
    { id:'duck', name:'Duck', emoji:'🦆', cat:'Farm & poultry', group:'duck', pitch:500, typeLabel:'Breed', types:['Pekin','Mallard','Runner','Khaki Campbell','Call duck','Muscovy','Rouen'], mascot:{body:'#fff2a6', accent:'#f2c84b', ears:'none', snout:'bill'} },
    { id:'goose', name:'Goose', emoji:'🪿', cat:'Farm & poultry', group:'goose', pitch:450, typeLabel:'Breed', types:['Embden','Toulouse','Chinese','African','Pilgrim'], mascot:{body:'#f5f5f2', accent:'#d6d6cf', ears:'none', snout:'bill'} },
    { id:'turkey', name:'Turkey', emoji:'🦃', cat:'Farm & poultry', group:'turkey', pitch:400, typeLabel:'Breed', types:['Broad Breasted Bronze','Bourbon Red','Narragansett','Heritage','Wild type'], mascot:{body:'#c99872', accent:'#8f5d3d', ears:'none', snout:'beak', wattle:true} },
    { id:'quail', name:'Quail', emoji:'🐦', cat:'Farm & poultry', group:'quail', pitch:2200, typeLabel:'Type', types:['Coturnix','Bobwhite','Button quail'], mascot:{body:'#d9b98f', accent:'#a07a4f', ears:'tuft', snout:'beak'} },
    { id:'peacock', name:'Peacock / Peafowl', emoji:'🦚', cat:'Farm & poultry', group:'peacock', pitch:800, typeLabel:'Type', types:['Indian blue','Green','White'], mascot:{body:'#8ec9e8', accent:'#3d8fb8', ears:'crest', snout:'beak'} },
    { id:'pigeon', name:'Pigeon / Dove', emoji:'🕊️', cat:'Farm & poultry', group:'pigeon', pitch:350, typeLabel:'Type', types:['Homing pigeon','Fantail','Ringneck dove','Diamond dove','Other'], mascot:{body:'#dcd8ea', accent:'#a59fc4', ears:'none', snout:'beak'} },
    { id:'cow', name:'Cow', emoji:'🐮', cat:'Farm & poultry', group:'cow', pitch:180, typeLabel:'Breed', types:['Holstein','Jersey','Angus','Hereford','Highland','Guernsey','Brown Swiss','Mixed'], mascot:{body:'#ffffff', accent:'#3b3b3b', ears:'side', snout:'muzzle', horns:true, spots:true} },
    { id:'bull', name:'Bull', emoji:'🐂', cat:'Farm & poultry', group:'cow', pitch:130, typeLabel:'Breed', types:['Angus','Hereford','Holstein','Highland','Brahman','Mixed'], mascot:{body:'#b8865c', accent:'#7a5233', ears:'side', snout:'muzzle', horns:true, ring:true} },
    { id:'goat', name:'Goat', emoji:'🐐', cat:'Farm & poultry', group:'goat', pitch:450, typeLabel:'Breed', types:['Nigerian Dwarf','Pygmy','Nubian','Boer','Alpine','LaMancha','Saanen'], mascot:{body:'#f3ece2', accent:'#c9b8a3', ears:'side', snout:'muzzle', horns:true, beard:true} },
    { id:'sheep', name:'Sheep', emoji:'🐑', cat:'Farm & poultry', group:'sheep', pitch:350, typeLabel:'Breed', types:['Merino','Suffolk','Dorper','Babydoll','Jacob','Shetland','Mixed'], mascot:{body:'#fbf7f0', accent:'#4a4040', ears:'side', snout:'muzzle', wool:true} },
    { id:'pig', name:'Pig', emoji:'🐷', cat:'Farm & poultry', group:'pig', pitch:300, typeLabel:'Breed', types:['Pot-bellied','Kunekune','Juliana','Yorkshire','Berkshire','Mini pig','Mixed'], mascot:{body:'#ffc6d3', accent:'#f398b0', ears:'pointy', snout:'pig'} },
    { id:'horse', name:'Horse / Pony', emoji:'🐴', cat:'Farm & poultry', group:'horse', pitch:400, typeLabel:'Breed', types:['Quarter Horse','Thoroughbred','Arabian','Appaloosa','Shetland pony','Welsh pony','Clydesdale','Paint','Mixed'], mascot:{body:'#c99a6e', accent:'#6b4a30', ears:'pointy', snout:'muzzle', mane:true} },
    { id:'donkey', name:'Donkey', emoji:'🫏', cat:'Farm & poultry', group:'donkey', pitch:350, typeLabel:'Type', types:['Standard','Miniature','Mammoth'], mascot:{body:'#b9b2b8', accent:'#6f6770', ears:'long', snout:'muzzle'} },
    { id:'mule', name:'Mule', emoji:'🫏', cat:'Farm & poultry', group:'donkey', pitch:380, typeLabel:'Type', types:['Mule','Hinny'], mascot:{body:'#a88a6e', accent:'#5d4633', ears:'long', snout:'muzzle', mane:true} },
    { id:'llama', name:'Llama', emoji:'🦙', cat:'Farm & poultry', group:'camelid', pitch:400, typeLabel:'Type', types:['Classic','Woolly','Other'], mascot:{body:'#f5ead8', accent:'#cdb48f', ears:'long', snout:'muzzle', wool:true} },
    { id:'alpaca', name:'Alpaca', emoji:'🦙', cat:'Farm & poultry', group:'camelid', pitch:450, typeLabel:'Type', types:['Huacaya','Suri'], mascot:{body:'#fff4e6', accent:'#d9bf9c', ears:'pointy', snout:'muzzle', wool:true} },
    { id:'frog', name:'Frog / Toad', emoji:'🐸', cat:'Other', group:'frog', pitch:500, typeLabel:'Species', types:["White's tree frog",'Pacman frog','African clawed frog','Toad','Other'], mascot:{body:'#a8e09a', accent:'#5fb04f', ears:'none', snout:'frog', frog:true} },
    { id:'gecko', name:'Gecko', emoji:'🦎', cat:'Other', group:'gecko', pitch:1200, typeLabel:'Species', types:['Leopard gecko','Crested gecko','Tokay gecko','Other'], mascot:{body:'#ffe08a', accent:'#e0a63a', ears:'none', snout:'frog', spots:true} },
    { id:'other', name:'Other animal', emoji:'🐾', cat:'Other', group:'generic', pitch:600, typeLabel:'What animal?', types:[], mascot:{body:'#ffd6c2', accent:'#f0a68a', ears:'round', snout:'cat'} }
  ];

  /* [phrase, emotion, profile, ageBias] */
  const P = {
    dog: [
      ['Play with me! Throw the ball!', 'playful', 'p:h b:f d:s v:L'],
      ['Someone is at the door!', 'alert', 'p:m b:m v:L'],
      ["Back off, I'm warning you.", 'angry', 'p:l d:l t:n s:y'],
      ['I need something... maybe outside?', 'anxious', 'p:h t:o c:r'],
      ["Please don't leave me alone!", 'anxious', 'p:h d:l t:o'],
      ["I'm so happy you're home!", 'excited', 'p:h b:m v:L'],
      ['Hey! Over here! Look at me!', 'excited', 'p:m b:f'],
      ['What was that noise?', 'curious', 'p:m b:1 d:s c:r'],
      ["I'm hungry. Is it dinner time?", 'hungry', 'p:m b:f c:r'],
      ['That thing is scary!', 'scared', 'p:h b:f v:q'],
      ["I'm sleepy and comfy.", 'content', 'p:l v:q d:l'],
      ["Ow, that hurts!", 'scared', 'p:h b:1 d:s v:L c:f'],
      ['Awoooo! Calling my pack!', 'excited', 'd:l t:o c:r'],
      ["I love you, human.", 'affectionate', 'p:m v:q t:o'],
      ['Mama, I need you!', 'anxious', 'p:h t:o', 'baby'],
      ['My old bones need a rest.', 'content', 'p:l v:q', 'senior']
    ],
    cat: [
      ['Feed me now, please.', 'hungry', 'c:r t:o b:1'],
      ["I'm upset. Leave me be!", 'angry', 'd:l v:L t:n'],
      ["I'm content. Keep petting me.", 'content', 'p:l s:y d:l t:n'],
      ['Hello! Notice me!', 'affectionate', 'b:1 d:s c:r'],
      ['Open this door right now.', 'anxious', 'b:m c:f'],
      ['Hssss... back away!', 'angry', 't:n p:h b:1'],
      ['I spy a bird! Ek-ek-ek!', 'excited', 'p:h b:m d:s'],
      ["Where are you? I'm lonely.", 'anxious', 'd:l t:o c:f'],
      ['Play with the feather toy!', 'playful', 'p:h b:f'],
      ['Mrrp? What are you doing?', 'curious', 'd:s c:r v:q'],
      ["I'm scared of that!", 'scared', 'p:h v:q c:f'],
      ['My bowl is half empty. Fix it.', 'hungry', 'b:f c:f'],
      ['Mama! Mew mew!', 'hungry', 'p:h b:m v:q', 'baby'],
      ["I'm cozy and I love you.", 'affectionate', 'v:q s:y']
    ],
    bird: [
      ['Good morning! Sing with me!', 'excited', 'p:h b:m t:o'],
      ['Hello, hello! Pretty bird!', 'playful', 'b:f t:o'],
      ['Danger! Something scary!', 'scared', 'v:L t:n b:m'],
      ["Come back! Don't leave me!", 'anxious', 'v:L d:l'],
      ["I'm happy and chatty today.", 'content', 'v:q b:m'],
      ['Treat please! Seeds!', 'hungry', 'b:f c:r'],
      ['Who is that?', 'curious', 'b:1 c:r d:s'],
      ["Don't touch me right now.", 'angry', 't:n d:s v:L'],
      ['Scritches, please.', 'affectionate', 'v:q t:o c:f'],
      ['Feed me, feed me!', 'hungry', 'p:h b:m', 'baby']
    ],
    guinea: [
      ['Wheek wheek! Veggies please!', 'hungry', 'p:h b:m c:r'],
      ["I'm happy! Popcorn time!", 'excited', 'p:h b:f d:s'],
      ["I'm content and comfy.", 'content', 'p:l s:y v:q'],
      ['Something is wrong, help!', 'scared', 'p:h d:l t:o'],
      ["Go away, I'm annoyed!", 'angry', 'p:l b:m t:n'],
      ['Who goes there?', 'alert', 'b:1 v:q'],
      ['Pet me gently, I love it.', 'affectionate', 'v:q s:y p:l']
    ],
    rabbit: [
      ['Danger! Thump thump!', 'alert', 'p:l b:f d:s v:L'],
      ["I'm grumpy, don't touch.", 'angry', 'p:l t:n'],
      ['Ooh, I love you, honk honk.', 'affectionate', 'b:m v:q'],
      ["I'm frightened!", 'scared', 'p:h d:l'],
      ["I'm relaxed. Life is good.", 'content', 'v:q s:y'],
      ['Treats? Did you say treats?', 'hungry', 'b:f c:r']
    ],
    smallpet: [
      ["I'm hungry! Seeds please.", 'hungry', 'p:h b:m'],
      ['Leave me alone!', 'angry', 't:n v:L'],
      ['Help, I am frightened!', 'scared', 'p:h d:l'],
      ["I'm playing! Wheee!", 'playful', 'b:m d:s'],
      ["I'm cozy and calm.", 'content', 'v:q s:y'],
      ['What is that? Sniff sniff.', 'curious', 'b:1 v:q'],
      ['Hold me nice and gentle.', 'affectionate', 'v:q t:o']
    ],
    ferret: [
      ['Dook dook! Best day ever!', 'playful', 'b:m p:l'],
      ['Chase me! I dare you!', 'excited', 'b:f d:s'],
      ["Ouch! Stop that!", 'angry', 'p:h t:n v:L'],
      ['Eek! That scared me!', 'scared', 'p:h b:1'],
      ["Sleepy noodle time.", 'content', 'v:q d:l']
    ],
    hen: [
      ['I laid an egg! Bragging time!', 'excited', 'b:m v:L c:r'],
      ["Everything's fine. Peck peck.", 'content', 'b:m v:q p:l'],
      ['Predator! Everyone hide!', 'scared', 'p:h v:L b:f'],
      ['Treats? Corn? Bugs?', 'hungry', 'b:f c:r'],
      ['Where is my flock?', 'anxious', 'd:l t:o'],
      ["Don't touch my eggs!", 'angry', 't:n p:l d:l'],
      ['Peep peep! Keep me warm!', 'anxious', 'p:h b:m', 'baby']
    ],
    rooster: [
      ['Good morning, everyone! Wake up!', 'excited', 'd:l v:L'],
      ['Ladies, I found food over here!', 'hungry', 'b:m p:l'],
      ['This is MY yard!', 'angry', 'd:l t:n'],
      ['Hawk! Take cover!', 'scared', 'p:h b:f'],
      ["All is well. I'm in charge.", 'content', 'v:q b:f'],
      ['Who goes there?', 'alert', 'b:1 c:r']
    ],
    duck: [
      ['Quack! Where is the pond?', 'curious', 'b:f'],
      ['Bread? Peas? Snacks?', 'hungry', 'b:m c:r'],
      ['Danger! Waddle away!', 'scared', 'v:L b:m p:h'],
      ['I am happy and splashing!', 'playful', 'b:m d:s'],
      ["Where's my flock?", 'anxious', 'd:l v:L'],
      ['Quiet quacks, all is well.', 'content', 'v:q']
    ],
    goose: [
      ['HONK! This is my territory!', 'angry', 'v:L t:n'],
      ['Intruder alert!', 'alert', 'b:m v:L'],
      ["Where's everyone going?", 'anxious', 'd:l'],
      ['Honk honk, hello friend.', 'affectionate', 'v:q b:f'],
      ['Snack time, human.', 'hungry', 'c:r b:f']
    ],
    turkey: [
      ['Gobble gobble! Look at me!', 'excited', 'b:m v:L'],
      ['Purr... all is calm.', 'content', 'v:q s:y'],
      ['Danger! Alarm!', 'scared', 'p:h b:1 v:L'],
      ['Where is everyone?', 'anxious', 'd:l t:o'],
      ['This is my space!', 'angry', 't:n p:l']
    ],
    quail: [
      ['Bob-white! Anyone out there?', 'curious', 'c:r b:f'],
      ['Seeds please!', 'hungry', 'b:m'],
      ['Eek, hide!', 'scared', 'v:L p:h'],
      ['All good here, cheep.', 'content', 'v:q']
    ],
    peacock: [
      ['Look at my gorgeous feathers!', 'excited', 'v:L d:l'],
      ['Danger nearby!', 'alert', 'v:L b:f'],
      ['Hello? Is anyone there?', 'curious', 'c:r'],
      ["Calm and fabulous.", 'content', 'v:q']
    ],
    pigeon: [
      ['Coo... I like you.', 'affectionate', 'p:l v:q'],
      ['This is my perch!', 'angry', 'v:L b:f'],
      ['Food? Crumbs?', 'hungry', 'b:m'],
      ["All's peaceful.", 'content', 's:y d:l']
    ],
    cow: [
      ['Where is my calf?', 'anxious', 'd:l v:L c:f'],
      ["I'm hungry! Bring hay!", 'hungry', 'd:l c:r'],
      ['Milking time, please!', 'anxious', 'b:f d:l'],
      ['Moo! Hello, herd!', 'content', 'v:q'],
      ["Don't come any closer.", 'angry', 'p:l t:n'],
      ['Something spooked me!', 'scared', 'p:h d:s'],
      ['Mama? Where are you?', 'anxious', 'p:h', 'baby']
    ],
    goat: [
      ['Maaa! Give me snacks!', 'hungry', 'b:f'],
      ["I'm bored, let's climb!", 'playful', 'p:h b:m'],
      ['Where did everyone go?', 'anxious', 'd:l v:L'],
      ['Hey! Pay attention to me!', 'excited', 'v:L b:1'],
      ['Mmm, content and chewing.', 'content', 'v:q p:l'],
      ["Back off, I'll head-butt!", 'angry', 't:n p:l'],
      ['Mama! Bottle time!', 'hungry', 'p:h', 'baby']
    ],
    sheep: [
      ["Baa! Don't leave the flock!", 'anxious', 'd:l'],
      ['Grass, please!', 'hungry', 'b:f'],
      ['Something scared me!', 'scared', 'p:h v:L'],
      ['Baa... all is calm.', 'content', 'v:q'],
      ['Mama, where are you?', 'anxious', 'p:h', 'baby']
    ],
    pig: [
      ['Oink oink! Snack time!', 'hungry', 'b:m p:l'],
      ["Happy grunts. Belly rubs!", 'content', 'b:m v:q'],
      ['SQUEAL! I am scared!', 'scared', 'p:h d:l v:L'],
      ["I'm cranky, back off.", 'angry', 'p:l t:n v:L'],
      ['Ooh, what is this? Sniff!', 'curious', 'b:f d:s'],
      ["Let's play in the mud!", 'playful', 'b:m d:s p:h']
    ],
    horse: [
      ['Hello, friend! Did you bring carrots?', 'affectionate', 'b:m p:l v:q'],
      ['Where is my herd?', 'anxious', 'd:l v:L c:f'],
      ['Feed me! I can hear the bucket.', 'hungry', 'b:m'],
      ['That startled me!', 'scared', 'p:h d:s t:n'],
      ['Snort... I am relaxed.', 'content', 't:n v:q'],
      ["Let's run!", 'excited', 'p:h d:l']
    ],
    donkey: [
      ['Hee-haw! Pay attention to me!', 'excited', 'd:l v:L'],
      ['Where is my buddy?', 'anxious', 'd:l c:f'],
      ['Breakfast, please!', 'hungry', 'b:m'],
      ["I'm not moving. No.", 'angry', 'p:l t:n'],
      ['All is fine.', 'content', 'v:q']
    ],
    camelid: [
      ['Mmmm... I am curious about you.', 'curious', 'v:q t:o'],
      ['Alarm! Something is out there!', 'alert', 'v:L b:f'],
      ["Back off or I'll spit!", 'angry', 't:n'],
      ['Humming, all is peaceful.', 'content', 's:y v:q'],
      ['Where are my friends?', 'anxious', 'd:l']
    ],
    frog: [
      ['Ribbit! Any lady frogs around?', 'affectionate', 'b:m'],
      ['It is about to rain!', 'excited', 'd:l b:m'],
      ['Eek! Let me go!', 'scared', 'p:h'],
      ['Croak... nice and humid.', 'content', 'v:q']
    ],
    gecko: [
      ['Chirp! This is my rock.', 'angry', 't:n'],
      ['Eek, put me down!', 'scared', 'p:h'],
      ['Crickets, please.', 'hungry', 'b:f'],
      ['All warm and happy.', 'content', 'v:q']
    ],
    generic: [
      ["I'm hungry!", 'hungry', 'c:r b:f'],
      ['Play with me!', 'playful', 'p:h b:m'],
      ["I'm scared!", 'scared', 'p:h v:L'],
      ["I'm upset, leave me alone.", 'angry', 't:n p:l'],
      ["I'm happy and calm.", 'content', 'v:q'],
      ['What was that?', 'curious', 'b:1 d:s'],
      ['Where is everyone?', 'anxious', 'd:l'],
      ['I love you!', 'affectionate', 'v:q t:o']
    ]
  };

  window.PV_DATA = { EMOTIONS, ANIMALS, PHRASES: P };
})();
