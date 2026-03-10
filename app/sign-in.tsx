import { Ionicons } from '@expo/vector-icons';
import { Description, FieldError, Input, Label, TextField } from 'heroui-native';
import { useState } from 'react';
import { z } from 'zod';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { withUniwind } from 'uniwind';

import { useSession } from '@/contexts/auth-context';
import { signInSchema, type SignInValues } from '@/lib/auth/schema';
import { formatCPF } from '@/lib/utils/format-cpf';

const StyledIonicons = withUniwind(Ionicons);

const AnimatedView = Animated.createAnimatedComponent(View);

export default function SignInScreen() {
  const router = useRouter();
  const { signIn } = useSession();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<SignInValues>({
    cpf: '',
    password: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof SignInValues, string>>>({});
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [showSuccessAnimation, setShowSuccessAnimation] = useState(false);

  const handleCPFChange = (text: string) => {
    const formatted = formatCPF(text);
    setFormData({ ...formData, cpf: formatted });
    // Clear error when user starts typing
    if (errors.cpf) {
      setErrors({ ...errors, cpf: undefined });
    }
  };

  const handlePasswordChange = (text: string) => {
    setFormData({ ...formData, password: text });
    // Clear error when user starts typing
    if (errors.password) {
      setErrors({ ...errors, password: undefined });
    }
  };

  const validateForm = (): boolean => {
    try {
      signInSchema.parse(formData);
      setErrors({});
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors: Partial<Record<keyof SignInValues, string>> = {};
        error.errors.forEach((err) => {
          const field = err.path[0] as keyof SignInValues;
          fieldErrors[field] = err.message;
        });
        setErrors(fieldErrors);
      }
      return false;
    }
  };

  const handleSignIn = async () => {
    if (!validateForm()) {
      // Haptic feedback for error
      if (Platform.OS === 'ios') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
      return;
    }

    setIsLoading(true);

    try {
      // TODO: Replace with actual API call
      // const response = await fetch('/api/auth/signin', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(formData),
      // });
      // const data = await response.json();

      // Mock successful login for demo
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Mock session data
      const sessionData = {
        user: {
          id: '1',
          name: 'Usuário Demo',
          cpf: formData.cpf,
        },
        token: 'mock-jwt-token',
      };

      // Success animation
      setShowSuccessAnimation(true);

      // Haptic feedback for success
      if (Platform.OS === 'ios') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }

      // Store session and navigate
      setTimeout(() => {
        signIn(sessionData);
        router.replace('/');
      }, 500);

    } catch (error) {
      // Haptic feedback for error
      if (Platform.OS === 'ios') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
      console.error('Sign in error:', error);
    } finally {
      setIsLoading(false);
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

          {/* Form */}
          <View className="gap-6 mb-8">
            {/* CPF Input */}
            <TextField isRequired isInvalid={!!errors.cpf}>
              <Label>CPF</Label>
              <View className="relative">
                <Input
                  placeholder="000.000.000-00"
                  keyboardType="number-pad"
                  autoCapitalize="none"
                  maxLength={14}
                  value={formData.cpf}
                  onChangeText={handleCPFChange}
                  className="pl-10"
                />
                <StyledIonicons
                  name="person-outline"
                  size={20}
                  className="absolute left-3 top-1/2 -mt-2.5 text-muted-foreground"
                  pointerEvents="none"
                />
              </View>
              <Description>Digite seu CPF para acessar a conta</Description>
              {errors.cpf && <FieldError>{errors.cpf}</FieldError>}
            </TextField>

            {/* Password Input */}
            <TextField isRequired isInvalid={!!errors.password}>
              <Label>Senha</Label>
              <View className="relative">
                <Input
                  placeholder="Digite sua senha"
                  secureTextEntry={!isPasswordVisible}
                  value={formData.password}
                  onChangeText={handlePasswordChange}
                  className="pl-10 pr-10"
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
                >
                  <StyledIonicons
                    name={isPasswordVisible ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    className="text-muted-foreground"
                  />
                </Pressable>
              </View>
              <Description>A senha deve ter pelo menos 6 caracteres</Description>
              {errors.password && <FieldError>{errors.password}</FieldError>}
            </TextField>

            {/* Forgot Password Link */}
            <Pressable className="self-end">
              <Text className="text-sm text-primary font-medium">
                Esqueceu a senha?
              </Text>
            </Pressable>
          </View>

          {/* Sign In Button */}
          <Pressable
            onPress={handleSignIn}
            disabled={isLoading}
            className={`w-full bg-black py-4 rounded-xl items-center justify-center ${isLoading ? 'opacity-50' : ''}`}
          >
            {isLoading ? (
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

        {/* Footer */}
        <View className="py-6 items-center">
          <Text className="text-muted-foreground text-sm">
            Não tem uma conta?{' '}
            <Text className="text-primary font-semibold">
              Criar conta
            </Text>
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
