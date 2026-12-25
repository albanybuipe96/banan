/** Opens a music file to hear how loud it is; it fails for a file that is not music. */
import { evenGain } from '@/domain/sounds/loudness'

/** Enough to measure by, and a long recording then takes little memory. */
const RATE = 8000

export async function measureTrack(file: Blob): Promise<number> {
  const audio = new OfflineAudioContext(1, 1, RATE)
  const sound = await audio.decodeAudioData(await file.arrayBuffer())
  return evenGain(sound.getChannelData(0))
}
