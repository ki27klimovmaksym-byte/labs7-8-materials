import 'package:flutter_bloc/flutter_bloc.dart';

enum LoginStatus { idle, pending, verified, serviceError }

abstract interface class LoginRepository {
  Future<void> verify(String email, String password);
}

class DemoLoginRepository implements LoginRepository {
  const DemoLoginRepository();

  @override
  Future<void> verify(String email, String password) =>
      Future<void>.delayed(const Duration(milliseconds: 450));
}

class LoginCubit extends Cubit<LoginStatus> {
  LoginCubit(this.repository) : super(LoginStatus.idle);

  final LoginRepository repository;

  static String? validateEmail(String? email) {
    final validEmail = RegExp(r'^[^@\s]+@[^@\s]+\.[^@\s]+$');
    return email != null && validEmail.hasMatch(email)
        ? null
        : 'Введіть коректну email-адресу';
  }

  static String? validatePassword(String? password) =>
      password != null && password.length >= 8 ? null : 'Щонайменше 8 символів';

  Future<void> submit(String email, String password) async {
    if (state == LoginStatus.pending ||
        validateEmail(email) != null ||
        validatePassword(password) != null) {
      return;
    }
    emit(LoginStatus.pending);
    try {
      await repository.verify(email, password);
      if (!isClosed) emit(LoginStatus.verified);
    } on Exception {
      if (!isClosed) emit(LoginStatus.serviceError);
    }
  }
}
