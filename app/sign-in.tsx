import { Ionicons } from '@expo/vector-icons';
import { Controller } from 'react-hook-form';
import { Description, FieldError, Input, Label, TextField } from 'heroui-native';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { withUniwind } from 'uniwind';

import { useSession } from '@/contexts/auth-context';
import { signInSchema, type SignInValues } from '@/lib/auth/schema';

const StyledIonicons = withUniwind(Ionicons);
const AnimatedView = Animated.createAnimatedComponent(View);

export default function SignInScreen() {
  const router = useRouter();
  const { signInWithCredentials } = useSession();
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [showSuccessAnimation, setShowSuccessAnimation] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    clearErrors,
    setValue,
  } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const handleSignIn = async (data: SignInValues) => {
    try {
      await signInWithCredentials(data);

      setShowSuccessAnimation(true);

      if (Platform.OS === 'ios') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }

      setTimeout(() => {
        router.replace('/');
      }, 500);
    } catch (error) {
      if (Platform.OS === 'ios') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }

      const message = error instanceof Error ? error.message : 'Erro inesperado. Tente novamente.';
      setError('root', { message });
      console.error('Sign in error:', error);
    }
  };

  const onError = () => {
    if (Platform.OS === 'ios') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-background"
    >
      <ScrollView
        contentContainerClassName="flex-1"
        keyboardShouldPersistTaps="handled"
        className="flex-1 m-3 mt-10"
      >
        <View className="flex-1 px-6 pt-12">
          {/* Header */}
          <View className="mb-8">
            <Text className="text-3xl font-bold text-foreground mb-2">
              Bem-vindo de volta
            </Text>
            <Text className="text-base text-muted-foreground">
              Faça login para continuar
            </Text>
          </View>

          {/* Error Message */}
          {errors.root && (
            <View className="mb-6 bg-destructive/10 border border-destructive/30 rounded-lg p-4">
              <View className="flex-row items-start gap-3">
                <StyledIonicons
                  name="alert-circle-outline"
                  size={20}
                  className="text-destructive mt-0.5"
                  pointerEvents="none"
                />
                <Text className="flex-1 text-sm text-destructive">{errors.root.message}</Text>
              </View>
            </View>
          )}

          {/* Form */}
          <View className="gap-6 mb-8">
            {/* E-mail Input */}
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, value }, fieldState: { error } }) => (
                <TextField isRequired isInvalid={!!error}>
                  <Label>E-mail</Label>
                  <View className="relative">
                    <Input
                      placeholder="voce@empresa.com.br"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                      autoComplete="email"
                      textContentType="emailAddress"
                      maxLength={180}
                      value={value}
                      onChangeText={(text) => {
                        onChange(text);
                        clearErrors();
                      }}
                      className="pl-10"
                      editable={!isSubmitting}
                    />
                    <StyledIonicons
                      name="mail-outline"
                      size={20}
                      className="absolute left-3 top-1/2 -mt-2.5 text-muted-foreground"
                      pointerEvents="none"
                    />
                  </View>
                  {!error && <Description>Digite seu e-mail para acessar a conta</Description>}
                  {error && <FieldError>{error.message}</FieldError>}
                </TextField>
              )}
            />

            {/* Password Input */}
            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, value }, fieldState: { error } }) => (
                <TextField isRequired isInvalid={!!error}>
                  <Label>Senha</Label>
                  <View className="relative">
                    <Input
                      placeholder="Digite sua senha"
                      secureTextEntry={!isPasswordVisible}
                      value={value}
                      onChangeText={(text) => {
                        onChange(text);
                        clearErrors();
                      }}
                      className="pl-10 pr-10"
                      editable={!isSubmitting}
                    />
                    <StyledIonicons
                      name="lock-closed-outline"
                      size={20}
                      className="absolute left-3 top-1/2 -mt-2.5 text-muted-foreground"
                      pointerEvents="none"
                    />
                    <Pressable
                      className="absolute right-3 top-1/2 -mt-2.5"
                      onPress={() => setIsPasswordVisible(!isPasswordVisible)}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                      disabled={isSubmitting}
                    >
                      <StyledIonicons
                        name={isPasswordVisible ? 'eye-off-outline' : 'eye-outline'}
                        size={20}
                        className="text-muted-foreground"
                      />
                    </Pressable>
                  </View>
                  {!error && <Description>A senha deve ter pelo menos 6 caracteres</Description>}
                  {error && <FieldError>{error.message}</FieldError>}
                </TextField>
              )}
            />

            {/* Forgot Password Link */}
            <Pressable className="self-end">
              <Text className="text-sm text-primary font-medium">
                Esqueceu a senha?
              </Text>
            </Pressable>
          </View>

          {/* Sign In Button */}
          <Pressable
            onPress={handleSubmit(handleSignIn, onError)}
            disabled={isSubmitting}
            className={`w-full bg-black py-4 rounded-xl items-center justify-center ${isSubmitting ? 'opacity-50' : ''}`}
          >
            {isSubmitting ? (
              <View className="flex-row items-center gap-2">
                <StyledIonicons name="reload-outline" size={20} className="text-white" />
                <Text className="text-white font-semibold text-base">Entrando...</Text>
              </View>
            ) : (
              <Text className="text-white font-semibold text-base">Entrar</Text>
            )}
          </Pressable>

          {/* Success Animation Overlay */}
          {showSuccessAnimation && (
            <AnimatedView
              entering={FadeIn}
              exiting={FadeOut}
              className="absolute inset-0 bg-background/80 items-center justify-center"
            >
              <StyledIonicons name="checkmark-circle" size={100} className="text-green-500" />
            </AnimatedView>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
