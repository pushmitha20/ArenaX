import { Linking } from 'react-native';
import { safeWebUrl } from './webUrl';

export async function openWebLink(value: string): Promise<void> {
  const url = safeWebUrl(value);
  if (!url) throw new Error('This website address is not valid.');
  try {
    await Linking.openURL(url);
  } catch {
    throw new Error('Could not open this website. Please try again.');
  }
}
