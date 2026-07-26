import type { NavigatorScreenParams } from '@react-navigation/native';

export type AuthStackParamList = {
  Onboarding: undefined;
  Welcome: undefined;
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
  OtpVerification: { email: string; purpose: 'reset' | 'verify' };
  ResetPassword: { email: string };
};

export type CourseStackParams = {
  CourseDetails: { courseId: string };
  VideoPlayer: { courseId: string; lessonId: string };
};

export type HomeStackParamList = {
  HomeMain: undefined;
  Search: undefined;
  Notifications: undefined;
  ProfileMain: undefined;
  Settings: undefined;
  EditProfile: undefined;
} & CourseStackParams;

export type LearningStackParamList = {
  LearningMain: undefined;
} & CourseStackParams;

export type CommunityStackParamList = {
  CommunityMain: undefined;
};


export type ProfileStackParamList = {
  ProfileMain: undefined;
  Settings: undefined;
  EditProfile: undefined;
} & CourseStackParams;

export type AppTabParamList = {
  HomeTab: NavigatorScreenParams<HomeStackParamList>;
  LearningTab: NavigatorScreenParams<LearningStackParamList>;
  CommunityTab: NavigatorScreenParams<CommunityStackParamList>;
};
