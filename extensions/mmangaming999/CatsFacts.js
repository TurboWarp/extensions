// Name: Cats Facts
// ID: catsfacts
// Description: Cat facts, breeds, age conversion, name generators and more.
// By: mmangaming999
// License: MIT

/*
   Created with ExtForge
   https://jwklong.github.io/extforge
*/
(async function(Scratch) {
    "use strict";

    function randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }
    function randomItem(list) {
    return list[randomInt(0, list.length - 1)];
    }

    
    const ExtForge = {
        Variables: new function() {
            this.raw_ = {};

            this.set = (name, value) => {
                this.raw_[name] = value;
            };

            this.get = (name) => {
                return this.raw_[name] ?? null;
            };
        }
    };

    class Extension {
        getInfo() {
            return {
                "id": "catsfacts",
                "name": Scratch.translate("Cats Facts"),
                "color1": "#13ec7c",
                "menuIconURI": "data:image/png;base64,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",
                "blocks": [{
                    "opcode": "block_eb4b1858d659937f",
                    "text": Scratch.translate("are cats cute?"),
                    "blockType": "Boolean",
                    "arguments": {}
                }, {
                    "opcode": "block_d692198ceca61b02",
                    "text": Scratch.translate("random cat fact"),
                    "blockType": "reporter",
                    "arguments": {}
                }, {
                    "opcode": "block_e6603a9b648cb720",
                    "text": Scratch.translate("random cat breed"),
                    "blockType": "reporter",
                    "arguments": {}
                }, {
                    "opcode": "block_cf0ce092fca28afa",
                    "text": Scratch.translate("ask CatAI a question [91472b29bae7b049]"),
                    "blockType": "command",
                    "arguments": {
                        "91472b29bae7b049": {
                            "type": "string",
                            "defaultValue": "are you a cat?"
                        }
                    }
                }, {
                    "opcode": "block_9f2c5fddfa8b1ab7",
                    "text": Scratch.translate("CatAI answer"),
                    "blockType": "reporter",
                    "arguments": {}
                }, {
                    "opcode": "block_5717fa57f6b3ae44",
                    "text": Scratch.translate("ask CatAI why cats are cute"),
                    "blockType": "reporter",
                    "arguments": {}
                }, {
                    "opcode": "block_ca0da360eafe6946",
                    "text": Scratch.translate("a random cat name for your pookie"),
                    "blockType": "reporter",
                    "arguments": {}
                }, {
                    "opcode": "block_675c5afc51ea7cbe",
                    "text": Scratch.translate("cat cuteness level"),
                    "blockType": "reporter",
                    "arguments": {}
                }, {
                    "opcode": "block_f36cc93abfe133f9",
                    "text": Scratch.translate("are cats better than dogs?"),
                    "blockType": "Boolean",
                    "arguments": {}
                }, {
                    "opcode": "block_13c160d6a1fa3fda",
                    "text": Scratch.translate("does CatAI like me?"),
                    "blockType": "Boolean",
                    "arguments": {}
                }, {
                    "opcode": "block_3423a2a04e8c80df",
                    "text": Scratch.translate("does a cat purr?"),
                    "blockType": "Boolean",
                    "arguments": {}
                }, {
                    "opcode": "block_015ce1b62c28ced3",
                    "text": Scratch.translate("how many cats should I have?"),
                    "blockType": "reporter",
                    "arguments": {}
                }, {
                    "opcode": "block_2eba295b3bda258f",
                    "text": Scratch.translate("cat intelligence level"),
                    "blockType": "reporter",
                    "arguments": {}
                }, {
                    "opcode": "block_54936d038ce5738c",
                    "text": Scratch.translate("cat happiness level"),
                    "blockType": "reporter",
                    "arguments": {}
                }, {
                    "opcode": "block_e3c43452775bd05d",
                    "text": Scratch.translate("is [d9ebaf5f279f1859] a cat breed?"),
                    "blockType": "Boolean",
                    "arguments": {
                        "d9ebaf5f279f1859": {
                            "type": "string",
                            "defaultValue": "Bengal"
                        }
                    }
                }, {
                    "opcode": "block_bed7d9e5ecf55caa",
                    "text": Scratch.translate("cat age [9ef343f8a2fd4686] in human years"),
                    "blockType": "reporter",
                    "arguments": {
                        "9ef343f8a2fd4686": {
                            "type": "number",
                            "defaultValue": 3
                        }
                    }
                }, {
                    "opcode": "block_e1cc1f3aecdd0fdc",
                    "text": Scratch.translate("random cat nickname"),
                    "blockType": "reporter",
                    "arguments": {}
                }, {
                    "opcode": "block_43933f055b3395f2",
                    "text": Scratch.translate("random cat color"),
                    "blockType": "reporter",
                    "arguments": {}
                }, {
                    "opcode": "block_b78b2857b8623ea5",
                    "text": Scratch.translate("random cat emoticon"),
                    "blockType": "reporter",
                    "arguments": {}
                }, {
                    "opcode": "block_6f4ed4c1037f9164",
                    "text": Scratch.translate("random cat personality"),
                    "blockType": "reporter",
                    "arguments": {}
                }, {
                    "opcode": "block_49d7d7fc675e75a4",
                    "text": Scratch.translate("random cat dream"),
                    "blockType": "reporter",
                    "arguments": {}
                }]
            }
        }
        async block_eb4b1858d659937f(args) {
            return true;
        }
        async block_d692198ceca61b02(args) {
            return randomItem(ExtForge.Variables.get("myList"));
        }
        async block_e6603a9b648cb720(args) {
            return randomItem(ExtForge.Variables.get("cat breeds"));
        }

        async block_cf0ce092fca28afa(args) {
            const sounds = ExtForge.Variables.get("answerlist").split("|");
            const length = randomInt(10, 15);
            const answer = [];

            for (let i = 0; i < length; i++) {
                answer.push(randomItem(sounds));
            }

            ExtForge.Variables.set("meowstring", answer.join(" "));
        }

        async block_9f2c5fddfa8b1ab7(args) {
            return (ExtForge.Variables.get("meowstring"))
        }
        async block_5717fa57f6b3ae44(args) {
            return (("Yes. cats are cute beacause they are sooo fluffy and if you look at them, you wanna eat them and squish them. (=^ï½¥Ï‰ï½¥^=)"))
        }
        async block_ca0da360eafe6946(args) {
            return randomItem(ExtForge.Variables.get("catnames"));
        }
        async block_675c5afc51ea7cbe(args) {
            return (((10) ** (1000)))
        }
        async block_f36cc93abfe133f9(args) {
            return true;
        }
        async block_13c160d6a1fa3fda(args) {
            return true;
        }
        async block_3423a2a04e8c80df(args) {
            return true;
        }
        async block_015ce1b62c28ced3(args) {
            return (((10) ** (1000)))
        }
        async block_2eba295b3bda258f(args) {
            return (("9999"))
        }
        async block_54936d038ce5738c(args) {
            return (("100%"))
        }
        async block_e3c43452775bd05d(args) {
            const breeds = ExtForge.Variables.get("cat breeds");
            return breeds.includes(args["d9ebaf5f279f1859"]);
        }
        
    async block_bed7d9e5ecf55caa(args) {
        const age = Math.max(0, Scratch.Cast.toNumber(args["9ef343f8a2fd4686"]));

        if (age <= 1) {
            return age * 15;
        }

        if (age <= 2) {
            return 15 + (age - 1) * 9;
        }

        return 24 + (age - 2) * 4;
    }
        
    async block_e1cc1f3aecdd0fdc(args) {
        return randomItem(ExtForge.Variables.get("nicknamelist"));
    }

    async block_43933f055b3395f2(args) {
        return randomItem(ExtForge.Variables.get("catcolors"));
    }

    async block_b78b2857b8623ea5(args) {
        return randomItem(ExtForge.Variables.get("catemoticons"));
    }

    async block_6f4ed4c1037f9164(args) {
        return randomItem(ExtForge.Variables.get("catpersonalities"));
    }

    async block_49d7d7fc675e75a4(args) {
        return randomItem(ExtForge.Variables.get("catdreams"));
    }

    }

    let extension = new Extension();
    // code compiled from extforge
    (async () => {
        ExtForge.Variables.set("myList", Scratch.Cast.toString(("Cats cannot taste sweetness.|Cats typically sleep 12 to 16 hours a day.|Most cats have 18 toes.|Cats have 30 permanent teeth.|Cats use their whiskers to sense their surroundings.|Cats can rotate their ears independently.|Cats can make more than 100 different vocal sounds.|A group of cats is called a clowder.|Male cats are sometimes called toms.|Female cats are sometimes called queens.|Cats walk on their toes.|Cats have excellent night vision.|Cats cannot see in complete darkness.|Cats have a reflective layer behind their retinas.|Cats can hear ultrasonic frequencies.|Cats use their tails to help maintain balance.|Cats have rough tongues covered in tiny papillae.|Cats spend a significant amount of time grooming themselves.|Cats sweat through their paw pads.|Cats have retractable claws.|Cats have a flexible spine.|Cats have a third eyelid.|Cats can jump several times their own height.|Cats use scent to mark their territory.|Cats have scent glands on their cheeks.|Cats sometimes purr when stressed or injured.|Kittens are born with their eyes closed.|Most kittens are born with blue eyes.|Cats can dream during REM sleep.|Cats have an excellent sense of smell.|Cats can drink seawater more effectively than humans, but should not be given it.|Domestic cats are descended from wildcats.|Cats were domesticated thousands of years ago.|Ancient Egyptians revered cats.|Cats can recognize their own names.|Cats often communicate with humans by meowing.|Slow blinking can indicate relaxation and trust.|Cats knead with their paws, a behavior that begins in kittenhood.|Cats are obligate carnivores.|Most adult cats have difficulty digesting lactose.|Chocolate is toxic to cats.|Lilies are extremely poisonous to cats.|Cats need taurine in their diet.|Cats can develop whisker fatigue or discomfort.|Some cats have extra toes, a condition called polydactyly.|Most calico cats are female.|Most orange tabby cats are male.|Siamese cats have temperature-sensitive coat coloration.|Sphynx cats are not necessarily completely hairless.|Maine Coons are among the largest domestic cat breeds.|Cats can move their ears toward sounds.|Cats have a strong righting reflex.|Cats can experience motion sickness.|Cats often prefer warm sleeping spots.|Catnip sensitivity is partly inherited.|Not all cats respond to catnip.|Cats can learn simple tricks.|Cats have individual personality traits.|Cats often prefer short bursts of activity.|Cats are naturally most active around dawn and dusk.")))
        ExtForge.Variables.set("myList", (String(ExtForge.Variables.get("myList")).split(("|"))))
        ExtForge.Variables.set("cat breeds", Scratch.Cast.toString(("Abyssinian|Aegean|American Bobtail|American Curl|American Shorthair|American Wirehair|Arabian Mau|Australian Mist|Balinese|Bengal|Birman|Bombay|Brazilian Shorthair|British Longhair|British Shorthair|Burmese|Burmilla|Chartreux|Chausie|Cornish Rex|Cymric|Devon Rex|Donskoy|Egyptian Mau|European Shorthair|Exotic Shorthair|Havana Brown|Highlander|Himalayan|Japanese Bobtail|Khao Manee|Korat|Kurilian Bobtail|LaPerm|Lykoi|Maine Coon|Manx|Munchkin|Nebelung|Norwegian Forest Cat|Ocicat|Oriental Longhair|Oriental Shorthair|Persian|Peterbald|Pixiebob|Ragamuffin|Ragdoll|Russian Blue|Savannah|Scottish Fold|Selkirk Rex|Siamese|Siberian|Singapura|Snowshoe|Somali|Sphynx|Tonkinese|Turkish Angora")))
        ExtForge.Variables.set("cat breeds", (String(ExtForge.Variables.get("cat breeds")).split(("|"))))
        ExtForge.Variables.set("answerlist", Scratch.Cast.toString(("purr|meow|hiss|grr|mmm|ssss|nyaa~|mrrp|mew|prrr|meooow|mrow")))
        ExtForge.Variables.set("meowstring", Scratch.Cast.toString(("")))
        ExtForge.Variables.set("catnames", Scratch.Cast.toString(("Luna|Milo|Oliver|Leo|Bella|Charlie|Lily|Lucy|Max|Chloe|Simba|Nala|Cleo|Loki|Oscar|Felix|Mochi|Oreo|Coco|Socks|Shadow|Smokey|Tiger|Ginger|Pumpkin|Peanut|Cookie|Biscuit|Muffin|Tofu|Sushi|Noodle|Waffles|Pancake|Pickles|Marshmallow|Snowball|Fluffy|Whiskers|Paws|Mittens|Boots|Buttons|Bubbles|Pebbles|Sprinkles|Cupcake|Brownie|Caramel|Honey|Maple|Cinnamon|Vanilla|Pepper|Salt|Sugar|Nutmeg|Hazel|Willow|Ivy|Rose|Daisy|Poppy|Jasmine|Blossom|Lavender|Fern|Clover|Sunny|Stormy|Cloud|Rain|Misty|Sky|Star|Nova|Cosmo|Comet|Pluto|Venus|Saturn|Apollo|Atlas|Orion|Galaxy|Nebula|Pixel|Byte|Glitch|Bit|Echo|Bongo|Ziggy|Jazz|Bowie|Pippin|Pico|Kiki|Mimi|Toto|Yuki|Neko|Momo|Tama|Suki|Nori|Wasabi|Boba|Chai|Bean|Jellybean|Cheddar|Nacho|Taco|Burrito|Bagel|Donut|Pretzel|Popcorn|Potato|Mango|Peach|Kiwi|Cherry|Blueberry|Lemon|Pudding|Truffle|Fudge|Bunny|Mouse|Bear|Panda|Koala|Fox|Otter|Goose|Duck|Goblin|Gremlin|Chaos|Sir Meowsalot|Professor Purr|Captain Whiskers|Meowzilla|Purrito|Catnip|Mr. Fluff|Tiny|Boo")))
        ExtForge.Variables.set("catnames", (String(ExtForge.Variables.get("catnames")).split(("|"))))
        ExtForge.Variables.set("nicknamelist", Scratch.Cast.toString(("Pookie|Floof|Fluffball|Little Bean|Meowster|Purrito|Furball|Tiny Tiger|Mr. Fluff|Paw Potato|Snugglebug|Furry Baby|Meowzilla|Fluffy Nugget|Little Loaf|Sir Purrs|Captain Meow|Paw Paw|Biscuit Baby|Purr Machine|Tiny Paws|Snuggles|Puffball|Baby Bean|Meow Muffin|Fuzzy Potato|Little Lion|Cuddle Monster|Purr Princess|Pawberry|Chonky|Mini Meow|Fluffykins|Purrkins|Kittyboo|Meowbean|Fuzzy Biscuit|Pawcake|Purrball|Little Angel")))
        ExtForge.Variables.set("nicknamelist", (String(ExtForge.Variables.get("nicknamelist")).split(("|"))))
        ExtForge.Variables.set("catcolors", Scratch.Cast.toString(("Black|White|Orange|Gray|Blue-gray|Cream|Chocolate|Lilac|Cinnamon|Fawn|Brown tabby|Silver tabby|Orange tabby|Classic tabby|Spotted tabby|Ticked tabby|Calico|Dilute calico|Tortoiseshell|Dilute tortoiseshell|Tuxedo|Black and white|Gray and white|Orange and white|Seal point|Blue point|Chocolate point|Lilac point|Smoke|Golden shaded")))
        ExtForge.Variables.set("catcolors", (String(ExtForge.Variables.get("catcolors")).split(("|"))))
        ExtForge.Variables.set("catpersonalities", Scratch.Cast.toString(("Playful|Curious|Sleepy|Affectionate|Independent|Adventurous|Shy|Energetic|Gentle|Mischievous|Friendly|Talkative|Quiet|Clingy|Clever|Relaxed|Dramatic|Goofy|Brave|Cuddly|Observant|Sassy|Chill|Social|Protective|Hungry|Grumpy|Chaotic|Patient|Confident|Silly|Loyal|Sweet|Stubborn|Mysterious")))
        ExtForge.Variables.set("catpersonalities", (String(ExtForge.Variables.get("catpersonalities")).split(("|"))))
        ExtForge.Variables.set("catemoticons", Scratch.Cast.toString(("(=^ï½¥Ï‰ï½¥^=)|(=^ï½¥ï½ªï½¥^=)|(=^ï½¥^=)|(=^â€¥^=)|(=ï½€Ï‰Â´=)|(=ï¼´ã‚§ï¼´=)|(=ï¼›ã‚§ï¼›=)|(=^-Ï‰-^=)|(=^ï½¥oï½¥^=)|à¸…(ï¼¾ãƒ»Ï‰ãƒ»ï¼¾à¸…)|à¸…^â€¢ï»Œâ€¢^à¸…|(^ãƒ»Ï‰ãƒ»^ )|:3|=^_^=|â‰½^â€¢â©Šâ€¢^â‰¼|^._.^|à¸…(â€¢ã……â€¢â€)à¸…|(=â†€Ï‰â†€=)|(=â‘ Ï‰â‘ =)|(=ï½€ã‚§Â´=)|Ê•â€¢Ì«Í¡â€¢Ê”|/á ï½¡êžˆï½¡áŸ\\|/á  - Ë• -ãƒž|/á Ëµ- â©Š -Ëµãƒž|(=à¶ á†½à¶ =)|(=^ â—¡ ^=)|(=^ â—• Ï‰ â—• ^=)|à¸…(=ï½¥Ï‰ï½¥=)à¸…|(=^â–½^=)|(=^ â—‡ ^=)")))
        ExtForge.Variables.set("catemoticons", (String(ExtForge.Variables.get("catemoticons")).split(("|"))))
        ExtForge.Variables.set("catdreams", Scratch.Cast.toString(("An infinite supply of tuna|Chasing a giant mouse|Sleeping on a cloud|Living in a cardboard castle|Swimming in a sea of catnip|Ruling the entire universe|Catching the red laser dot|Eating a giant fish|Flying through space|Being a superhero|Sleeping for 100 years|Getting infinite head scratches|Exploring a magical forest|Finding a mountain of treats|Becoming a famous singer|Owning a human|Living on the moon|Having a golden litter box|Chasing butterflies|Becoming the king of cats|Discovering a planet made of fish|Knocking everything off a table|Living inside a giant blanket|Meeting an alien cat|Having unlimited cardboard boxes|Becoming invisible|Eating a tuna sandwich|Taking over the internet|Finding the warmest sunny spot|Having a personal chef|Being a tiny lion|Exploring an underwater kingdom|Sleeping on a giant pillow|Becoming a wizard|Getting cuddles forever")))
        ExtForge.Variables.set("catdreams", (String(ExtForge.Variables.get("catdreams")).split(("|"))))
    })();

    Scratch.extensions.register(extension);
})(Scratch);

