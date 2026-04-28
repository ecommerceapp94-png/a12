import type { NavigatorScreenParams } from '@react-navigation/native';
import type { Profile } from '../types';

// ----------------------- Discover -----------------------
export type DiscoverStackParamList = {
  Swipe: undefined;
  ProfileDetail: { profileId: string };
  PhotoGallery: { profileId: string; initialIndex?: number };
  InterestPeers: { interestId: string };
  MatchAnimation: { profileId: string };
};

// ----------------------- Matches -----------------------
export type MatchesStackParamList = {
  MatchesList: undefined;
  Chat: { profileId: string };
  VoicePlayback: { profileId: string; messageId: string };
  VideoCall: { profileId: string };
  MatchProfile: { profileId: string };
};

// ----------------------- Inbox -----------------------
export type InboxStackParamList = {
  Conversations: undefined;
  FullChat: { profileId: string };
  AttachmentPicker: { profileId: string };
  MessageDelivery: { profileId: string; messageId: string };
  QuickProfile: { profileId: string };
};

// ----------------------- Self Profile -----------------------
export type ProfileStackParamList = {
  ProfileEdit: undefined;
  AddPhoto: undefined;
  PromptsPicker: undefined;
  InterestsPicker: undefined;
  Preview: undefined;
};

// ----------------------- Settings/Premium -----------------------
export type SettingsStackParamList = {
  Filters: undefined;
  Distance: undefined;
  AgeRange: undefined;
  Premium: undefined;
  Subscribe: { planId: string };
};

// ----------------------- Tabs -----------------------
export type RootTabParamList = {
  Discover: NavigatorScreenParams<DiscoverStackParamList>;
  Matches: NavigatorScreenParams<MatchesStackParamList>;
  Inbox: NavigatorScreenParams<InboxStackParamList>;
  Profile: NavigatorScreenParams<ProfileStackParamList>;
  Settings: NavigatorScreenParams<SettingsStackParamList>;
};

// Helper shortcut used by mock data.
export type AnyProfile = Profile;
