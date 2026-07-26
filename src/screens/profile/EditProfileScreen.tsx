import React, { useState } from 'react';
import { Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTheme } from '../../theme';
import { Screen } from '../../components/layout/Screen';
import { Avatar } from '../../components/primitives/Avatar';
import { Button } from '../../components/primitives/Button';
import { TextField } from '../../components/primitives/TextField';
import { IconButton } from '../../components/primitives/IconButton';
import { useProfile, useUpdateProfile } from '../../hooks/useProfile';
import { useUiStore } from '../../store/uiStore';
import type { HomeStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<HomeStackParamList, 'EditProfile'>;

export function EditProfileScreen({ navigation }: Props) {
  const theme = useTheme();
  const profileQuery = useProfile();
  const updateProfile = useUpdateProfile();
  const showSnackbar = useUiStore(s => s.showSnackbar);

  const [name, setName] = useState(profileQuery.data?.name ?? '');
  const [headline, setHeadline] = useState(profileQuery.data?.headline ?? '');
  const [bio, setBio] = useState(profileQuery.data?.bio ?? '');
  const [location, setLocation] = useState(profileQuery.data?.location ?? '');

  const handleSave = async () => {
    await updateProfile.mutateAsync({ name, headline, bio, location });
    showSnackbar({ text: 'Profile updated.', tone: 'success' });
    navigation.goBack();
  };

  return (
    <Screen scroll>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <IconButton name="arrowLeft" accessibilityLabel="Go back" onPress={() => navigation.goBack()} style={{ marginLeft: -12 }} />
        <Text style={[theme.typography.title1, { color: theme.colors.onSurface }]}>Edit profile</Text>
      </View>

      <View style={{ alignItems: 'center', marginTop: theme.spacing.lg }}>
        <Avatar uri={profileQuery.data?.avatarUrl} name={name || 'You'} size={88} />
        <Button
          label="Change photo"
          variant="text"
          onPress={() => showSnackbar({ text: 'Photo picker would open here.', tone: 'primary' })}
          style={{ marginTop: 4 }}
        />
      </View>

      <View style={{ gap: theme.spacing.lg, marginTop: theme.spacing.lg }}>
        <TextField label="Full name" value={name} onChangeText={setName} />
        <TextField label="Headline" value={headline} onChangeText={setHeadline} placeholder="e.g. Frontend Developer @ Company" />
        <TextField label="Bio" value={bio} onChangeText={setBio} multiline numberOfLines={3} />
        <TextField label="Location" leftIcon="globe" value={location} onChangeText={setLocation} />
        <Button label="Save changes" onPress={handleSave} loading={updateProfile.isPending} size="lg" fullWidth />
      </View>
    </Screen>
  );
}
