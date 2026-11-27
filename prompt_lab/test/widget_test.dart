import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:prompt_lab/main.dart';

void main() {
  testWidgets('shows the prompt comparison and login form', (tester) async {
    await tester.pumpWidget(const ProviderScope(child: PromptLabApp()));
    await tester.pumpAndSettle();

    expect(find.text('Базовий варіант'), findsOneWidget);
    expect(find.text('LoginScreen'), findsOneWidget);
    expect(find.text('Few-shot'), findsNWidgets(2));
    expect(find.text('Переглянути техніку'), findsOneWidget);
  });

  testWidgets('validates email and password before submit', (tester) async {
    await tester.pumpWidget(const ProviderScope(child: PromptLabApp()));
    await tester.pumpAndSettle();

    await tester.tap(find.text('Увійти'));
    await tester.pumpAndSettle();
    expect(find.text('Введіть коректну email-адресу'), findsOneWidget);
    expect(find.text('Щонайменше 8 символів'), findsOneWidget);

    await tester.enterText(
      find.byType(TextFormField).at(0),
      'student@example.com',
    );
    await tester.enterText(find.byType(TextFormField).at(1), 'password123');
    await tester.tap(find.text('Увійти'));
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 500));
    await tester.pumpAndSettle();
    expect(
      find.text('Демо: дані перевірено, автентифікація не підключена.'),
      findsOneWidget,
    );
  });
}
