// PART A (0 – 36.56 s): hook, cabinet, speech, cards
// A1 — hook: Pak Jokowi waves at camera in front of the palace ("Kalian tahu enggak?")
SHOTS.push({ start: 0, end: 3.30, tr: 'whip', draw(ctx, lt, t) {
  const cam = camStd(lt, t, { y: 960, z0: 1.12, z1: 1.0, dur: .5, punches: [.1, .68], pz: .05, sh: 3 });
  sky(ctx, cam, t, { top: '#4aaeea', bot: '#d7f0fb', sun: [880, 260, 80] });
  applyCam(ctx, cam, .6); for (const [x, s, sd] of [[-60, 1.1, 1], [1130, 1.3, 2]]) tree(ctx, x, 1180, s, sd);
  applyCam(ctx, cam, .9); palace(ctx, 540, 1120, 1.22, { sign: 'ISTANA' });
  applyCam(ctx, cam, 1); plaza(ctx, 1120, { grass: '#6cc24f' });
  const pk = punch(lt, .1, .3), wave = Math.sin(lt * 13) * .35;
  drawStick(ctx, C(JKW, { x: 540, y: 1640 + bobY(t, 7, 10), s: 1150, squash: 1 + pk * .03, headTilt: .07 + Math.sin(lt * 5) * .02,
    arms: { L: [.9, -2.2], R: [2.4 + wave * .3, .5 + wave] }, face: { eyes: 'happy', mouth: 'beam', browAng: .2, browUp: .6 } }));
  burst(ctx, 880, 560, 140 * popIn(lt, .1), 12, '#ffd23a', 4); text(ctx, '?', 880, 560, 150 * popIn(lt, .1), '#e8262d', INK, 12, 'Poppins', 700);
} });
