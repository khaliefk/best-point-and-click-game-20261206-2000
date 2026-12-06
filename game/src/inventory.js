// Inventory: the six things Mara can carry, and what using each one does.
// Puzzles resolve from the story (a wick is cloth, a lock wants its key),
// never from trying every object on every other object.

import { giveItem, takeItem } from './state.js';

export const ITEMS = {
  hook: { name: 'Boat Hook', blurb: 'Reaches things that bite.' },
  sailcloth: { name: 'Sailcloth Scrap', blurb: 'Dry canvas. A fine wick.' },
  key: { name: 'Brass Key', blurb: 'Small, green at the edges.' },
  flask: { name: 'Oil Flask', blurb: 'Lamp oil, filled to the neck.' },
  clapper: { name: 'Brass Clapper', blurb: "The bell's lost voice." },
  matches: { name: 'Matches', blurb: "Ranu's dry matches, in a tin." },
};

export const ITEM_ORDER = ['hook', 'sailcloth', 'key', 'flask', 'clapper', 'matches'];

// Use `itemId` on hotspot `hotspotId`. Returns { text, sound, wrong } for the
// narration line, or null when the pairing means nothing at all.
export function useItemOn(state, itemId, hotspotId) {
  const f = state.flags;

  if (hotspotId === 'lantern') {
    if (itemId === 'sailcloth') {
      if (f.wickFitted) return { text: 'The new wick is already seated in the burner.', sound: 'click' };
      f.wickFitted = true;
      f.lanternChecked = true;
      takeItem(state, 'sailcloth');
      return { text: 'You roll the sailcloth into a wick and seat it in the burner. Dry and snug.', sound: 'pickup' };
    }
    if (itemId === 'flask') {
      if (f.oilFilled) return { text: 'The tank is full already. No sense wasting oil.', sound: 'click' };
      f.oilFilled = true;
      f.lanternChecked = true;
      takeItem(state, 'flask');
      return { text: 'Oil glugs into the tank until the gauge needle lifts. The lantern smells ready.', sound: 'unlock' };
    }
    if (itemId === 'matches') {
      if (f.lanternLit) return { text: 'It is lit. Keep the matches dry for another night.', sound: 'click' };
      if (!f.wickFitted) return { text: 'You strike a match at the burnt, sodden wick. It only smokes. It needs a dry wick first.', sound: 'wrong', wrong: true };
      if (!f.oilFilled) return { text: 'The dry wick catches, flares, and dies. The tank is empty; it needs oil.', sound: 'wrong', wrong: true };
      f.lanternLit = true;
      return { text: 'The wick drinks the oil and blooms into a tall, steady flame. The pier glows gold.', sound: 'light' };
    }
    if (itemId === 'hook') return { text: 'The hook could tap the glass, but that fixes nothing.', sound: 'click' };
    if (itemId === 'clapper') return { text: 'Brass on glass. The clapper belongs in the bell, not the lantern.', sound: 'click' };
    if (itemId === 'key') return { text: 'The lantern has no lock. It has a thirst and a burnt wick.', sound: 'click' };
  }

  if (hotspotId === 'bell') {
    if (itemId === 'clapper') {
      if (f.bellFitted) return { text: 'The clapper already hangs inside the bell.', sound: 'click' };
      f.bellFitted = true;
      takeItem(state, 'clapper');
      return { text: 'The clapper slides onto its pin with a soft brass sigh. The bell has its voice back.', sound: 'unlock' };
    }
    if (itemId === 'hook') return { text: 'You could ring it with the hook, but a bell with no clapper only thuds.', sound: 'click' };
    if (itemId === 'matches') return { text: 'Fire near the bell rope? Pak Ranu would have words.', sound: 'click' };
    return { text: 'The bell wants one thing: its clapper.', sound: 'click' };
  }

  if (hotspotId === 'crabpot') {
    if (itemId === 'hook') {
      if (f.keyTaken) return { text: 'The pot holds only a very offended crab now.', sound: 'click' };
      f.keyTaken = true;
      giveItem(state, 'key');
      return { text: 'You fish with the boat hook and lift out a small brass key. The crab applauds with both claws, angrily.', sound: 'pickup' };
    }
    return { text: 'Reaching in with that is still reaching in. The crab is watching.', sound: 'click' };
  }

  if (hotspotId === 'baitbox') {
    if (itemId === 'key') {
      if (f.baitOpen) return { text: 'The bait box stands open and empty of everything but smell.', sound: 'click' };
      f.baitOpen = true;
      f.flaskTaken = true;
      giveItem(state, 'flask');
      return { text: 'The brass key turns. Inside, under the bait rags, sits a full flask of lamp oil.', sound: 'unlock' };
    }
    if (itemId === 'hook') return { text: 'You pry at the lid with the hook. The little brass lock holds.', sound: 'click' };
    return { text: 'The bait box is locked with a small brass lock.', sound: 'click' };
  }

  if (hotspotId === 'ranu') {
    if (itemId === 'clapper') return { text: 'Show it to him properly. Talk to Pak Ranu.', sound: 'click' };
    if (itemId === 'flask') return { text: '"Save that for the lantern, Mara. I run on tea."', sound: 'click' };
    return { text: 'Pak Ranu raises an eyebrow. "For me? Talk first, gift later."', sound: 'click' };
  }

  if (hotspotId === 'awning') {
    return { text: 'The stall awning flaps in the evening breeze. Nothing to do with that here.', sound: 'click' };
  }

  if (hotspotId === 'water' || hotspotId === 'underwater' || hotspotId === 'clapper') {
    if (itemId === 'matches') return { text: 'Matches and seawater have never been friends.', sound: 'click' };
    if (itemId === 'flask') return { text: 'Oil on the water would only make the channel shine. The lantern needs it more.', sound: 'click' };
    return { text: 'The water keeps its own counsel.', sound: 'click' };
  }

  return null;
}
