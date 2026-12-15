import 'dart:async';

import 'package:bloc_test/bloc_test.dart';
import 'package:mocktail/mocktail.dart';
import 'package:prompt_lab/login/login_cubit.dart';
import 'package:test/test.dart';

class MockLoginRepository extends Mock implements LoginRepository {}

void main() {
  const validEmail = 'student@example.com';
  const validPassword = 'password1';
  const sevenCharPassword = '1234567';
  const eightCharPassword = '12345678';

  late MockLoginRepository repository;

  setUp(() {
    repository = MockLoginRepository();
  });

  group('LoginCubit', () {
    test('initial state is LoginStatus.idle', () {
      final cubit = LoginCubit(repository);
      addTearDown(cubit.close);

      expect(cubit.state, LoginStatus.idle);
      verifyZeroInteractions(repository);
    });

    group('validation', () {
      test(
        'validatePassword rejects 7 characters and accepts 8 characters',
        () {
          expect(
            LoginCubit.validatePassword(sevenCharPassword),
            'Щонайменше 8 символів',
          );
          expect(LoginCubit.validatePassword(eightCharPassword), isNull);
        },
      );

      test('validateEmail rejects invalid email and accepts valid email', () {
        expect(
          LoginCubit.validateEmail('invalid-email'),
          'Введіть коректну email-адресу',
        );
        expect(LoginCubit.validateEmail(validEmail), isNull);
      });
    });

    blocTest<LoginCubit, LoginStatus>(
      'emits [pending, verified] when repository.verify succeeds',
      setUp: () {
        when(() => repository.verify(any(), any())).thenAnswer((_) async {});
      },
      build: () => LoginCubit(repository),
      act: (cubit) => cubit.submit(validEmail, validPassword),
      expect: () => const [LoginStatus.pending, LoginStatus.verified],
      verify: (_) {
        verify(() => repository.verify(validEmail, validPassword)).called(1);
        verifyNoMoreInteractions(repository);
      },
    );

    blocTest<LoginCubit, LoginStatus>(
      'emits [pending, serviceError] when repository.verify throws Exception',
      setUp: () {
        when(() => repository.verify(any(), any()))
            .thenAnswer((_) async => throw Exception('Service error'));
      },
      build: () => LoginCubit(repository),
      act: (cubit) => cubit.submit(validEmail, validPassword),
      expect: () => const [LoginStatus.pending, LoginStatus.serviceError],
      verify: (_) {
        verify(() => repository.verify(validEmail, validPassword)).called(1);
        verifyNoMoreInteractions(repository);
      },
    );

    blocTest<LoginCubit, LoginStatus>(
      'does not call repository when email is invalid',
      build: () => LoginCubit(repository),
      act: (cubit) => cubit.submit('not-an-email', validPassword),
      expect: () => const <LoginStatus>[],
      verify: (_) {
        verifyNever(() => repository.verify(any(), any()));
        verifyNoMoreInteractions(repository);
      },
    );

    blocTest<LoginCubit, LoginStatus>(
      'does not call repository when password has 7 characters',
      build: () => LoginCubit(repository),
      act: (cubit) => cubit.submit(validEmail, sevenCharPassword),
      expect: () => const <LoginStatus>[],
      verify: (_) {
        verifyNever(() => repository.verify(any(), any()));
        verifyNoMoreInteractions(repository);
      },
    );

    blocTest<LoginCubit, LoginStatus>(
      'emits [pending, verified] when password has exactly 8 characters',
      setUp: () {
        when(() => repository.verify(any(), any())).thenAnswer((_) async {});
      },
      build: () => LoginCubit(repository),
      act: (cubit) => cubit.submit(validEmail, eightCharPassword),
      expect: () => const [LoginStatus.pending, LoginStatus.verified],
      verify: (_) {
        verify(() => repository.verify(validEmail, eightCharPassword))
            .called(1);
        verifyNoMoreInteractions(repository);
      },
    );

    blocTest<LoginCubit, LoginStatus>(
      'ignores duplicate submit while state is pending',
      build: () => LoginCubit(repository),
      act: (cubit) async {
        final completer = Completer<void>();
        when(() => repository.verify(any(), any()))
            .thenAnswer((_) => completer.future);

        final firstRequest = cubit.submit(validEmail, validPassword);
        expect(cubit.state, LoginStatus.pending);

        await cubit.submit(validEmail, validPassword);

        completer.complete();
        await firstRequest;
      },
      expect: () => const [LoginStatus.pending, LoginStatus.verified],
      verify: (_) {
        verify(() => repository.verify(validEmail, validPassword)).called(1);
        verifyNoMoreInteractions(repository);
      },
    );
  });
}
