// Dialogue: Pak Ranu remembers what Mara does and what she says.
// A node is { speaker, text, choices: [{ label, run }] }. Choosing a line
// calls run(), which answers with the next node through fx.say, or closes
// the talk with fx.close. Story effects go through fx as well, so this file
// only decides words and memory, never rendering.

import { giveItem, hasItem, takeItem } from './state.js';

function node(speaker, text, choices) {
  return { speaker, text, choices };
}

function leaveChoice(fx, text) {
  return {
    label: text || 'I should get back to the lantern.',
    run() {
      fx.close();
      fx.narrate('Pak Ranu nods toward the dark lantern. "Mind the tide, Mara."');
    },
  };
}

// Hand the clapper back. Ranu trades his dry matches, then sends the clapper
// up to the bell with Mara because his knees will not climb.
function returnClapper(state, fx, confessed) {
  const f = state.flags;
  f.clapperReturned = true;
  f.matchesGiven = true;
  takeItem(state, 'clapper');
  fx.sound('unlock');
  const opening = confessed
    ? 'He turns the clapper over once, then grins. "Honest brass, honest girl. We are square."'
    : '"My clapper!" He holds it to the light like a coin. "You have good eyes, Mara."';
  fx.say(
    node('Pak Ranu', `${opening} "Take my dry matches. And take this back up: hang it in the bell. My knees retired before I did."`, [
      {
        label: 'Take the matches and the clapper.',
        run() {
          giveItem(state, 'matches');
          giveItem(state, 'clapper');
          fx.sound('pickup');
          fx.say(
            node('Pak Ranu', '"Light first, then ring. The ferry reads the light and answers the bell. Both, mind, or she keeps to the deep water."', [
              leaveChoice(fx, 'Light, then ring. Got it.'),
            ]),
          );
        },
      },
    ]),
  );
}

function askAboutLantern(state, fx) {
  const f = state.flags;
  let text;
  if (f.lanternLit) text = '"There she burns. Now the bell, Mara, and the ferry will turn her nose home."';
  else if (f.wickFitted && f.oilFilled) text = '"Wick dry, tank full. All she wants now is a flame, and my matches are dry as church dust."';
  else if (f.lanternChecked) text = '"Burnt wick, empty tank, same as every spring. Stall canvas makes a fine wick. My oil sits in the bait box below, locked against gulls."';
  else text = '"Dead as a doornail since the squall. Go and look at her close, Mara. A lantern tells you what she needs if you ask properly."';
  fx.say(node('Pak Ranu', text, [talkChoices(state, fx)].flat()));
}

function talkChoices(state, fx) {
  const f = state.flags;
  const choices = [];
  choices.push({
    label: 'What does the lantern need?',
    run() {
      askAboutLantern(state, fx);
    },
  });
  if (hasItem(state, 'clapper') && !f.clapperReturned) {
    choices.push({
      label: 'I found your bell clapper.',
      run() {
        returnClapper(state, fx, false);
      },
    });
    choices.push({
      label: "I haven't seen any clapper.",
      run() {
        // She is holding it. Ranu hears the brass shift in her pocket.
        f.liedToRanu = true;
        fx.sound('wrong');
        fx.say(
          node('Pak Ranu', 'He looks at her a long moment. Something in her pocket clinks, soft as a spoon in a cup. "Haven\'t you," he says. "Well. Keep an eye out."', [
            leaveChoice(fx, '...I will.'),
          ]),
        );
      },
    });
  } else if (!f.clapperReturned) {
    choices.push({
      label: 'Where did you lose the clapper?',
      run() {
        fx.say(
          node('Pak Ranu', '"Slipped its pin when I hauled the bell rope at noon. Heard it bounce under the pier, into the shallows. The tide will take it if the dark does not."', [
            leaveChoice(fx, 'Under the pier. I will look.'),
          ]),
        );
      },
    });
  }
  choices.push(leaveChoice(fx));
  return choices;
}

// Entry point: Mara clicks Pak Ranu.
export function startRanuTalk(state, fx) {
  const f = state.flags;
  fx.sound('talk');

  // He remembers the lie, and says so before anything else.
  if (f.liedToRanu && !f.clapperReturned && hasItem(state, 'clapper')) {
    fx.say(
      node('Pak Ranu', '"Back again." His eyes drop to her pocket. "That clink followed you up the stairs, Mara. Brass has a voice even in a pocket."', [
        {
          label: 'You are right. Here is your clapper. Sorry.',
          run() {
            f.lieConfessed = true;
            returnClapper(state, fx, true);
          },
        },
        {
          label: 'It is only my keys.',
          run() {
            fx.sound('wrong');
            fx.say(
              node('Pak Ranu', '"Keys." He folds his arms. "Then ring the bell with your keys, and see what the ferry thinks of that." He turns back to his nets.', [
                leaveChoice(fx, '...'),
              ]),
            );
          },
        },
      ]),
    );
    return;
  }

  if (!f.ranuMet) {
    f.ranuMet = true;
    fx.say(
      node('Pak Ranu', '"Mara! Thank the tide you are here. The pier lantern is dead, my bell has lost its clapper, and the dawn ferry comes down that channel blind."', talkChoices(state, fx)),
    );
    return;
  }

  if (f.matchesGiven) {
    const text = f.lanternLit
      ? '"The light is up. Ring her home, Mara."'
      : '"Matches in hand, clapper in pocket. Wick, oil, flame, bell. In that order, and mind the tide."';
    fx.say(node('Pak Ranu', text, [leaveChoice(fx)]));
    return;
  }

  const greeting = f.lanternChecked
    ? '"Well? What did the lantern tell you?"'
    : '"Evening, Mara. The channel is getting dark and so is my mood."';
  fx.say(node('Pak Ranu', greeting, talkChoices(state, fx)));
}
