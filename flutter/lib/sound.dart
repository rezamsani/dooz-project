import 'package:flutter/services.dart';

import 'storage.dart';

class DoozSound {
  void playMove(DoozStore store) {
    if (store.soundMuted) return;
    switch (store.soundStyle) {
      case SoundStyleId.wood:
        HapticFeedback.lightImpact();
        SystemSound.play(SystemSoundType.click);
      case SoundStyleId.soft:
        HapticFeedback.selectionClick();
      case SoundStyleId.santur:
        HapticFeedback.mediumImpact();
        SystemSound.play(SystemSoundType.click);
    }
  }

  void playWin(DoozStore store) {
    if (store.soundMuted) return;
    HapticFeedback.mediumImpact();
    SystemSound.play(SystemSoundType.click);
  }

  void playClick(DoozStore store) {
    if (store.soundMuted) return;
    HapticFeedback.selectionClick();
  }
}
