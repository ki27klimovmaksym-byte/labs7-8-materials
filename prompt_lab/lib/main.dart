import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'widgets/custom_dropdown.dart';

void main() => runApp(const ProviderScope(child: PromptLabApp()));

final loginBusyProvider = StateProvider<bool>((ref) => false);

class PromptLabApp extends StatelessWidget {
  const PromptLabApp({super.key});
  @override
  Widget build(BuildContext context) => MaterialApp(
    title: 'Prompt Lab',
    debugShowCheckedModeBanner: false,
    theme: ThemeData(
      colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xff6658d3)),
      useMaterial3: true,
    ),
    home: const PromptComparisonScreen(),
  );
}

class PromptComparisonScreen extends ConsumerStatefulWidget {
  const PromptComparisonScreen({super.key});
  @override
  ConsumerState<PromptComparisonScreen> createState() =>
      _PromptComparisonScreenState();
}

class _PromptComparisonScreenState
    extends ConsumerState<PromptComparisonScreen> {
  final _formKey = GlobalKey<FormState>();
  final _email = TextEditingController();
  final _password = TextEditingController();
  bool _obscure = true;
  String _selectedTechnique = 'Few-shot';
  @override
  void dispose() {
    _email.dispose();
    _password.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    backgroundColor: const Color(0xfff6f5fb),
    appBar: AppBar(
      title: const Text('Prompt engineering · Flutter'),
      centerTitle: false,
    ),
    body: Center(
      child: ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: 1040),
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'Від короткого запиту до надійного UI',
                style: Theme.of(context).textTheme.headlineMedium
                    ?.copyWith(fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 8),
              const Text(
                'Порівняння результатів генерації та технік керування контекстом',
              ),
              const SizedBox(height: 24),
              LayoutBuilder(
                builder: (context, c) {
                  final comparison = _card(
                    'Базовий варіант',
                    '«Зроби екран логіну на Flutter»',
                    const [
                      '• StatelessWidget без керування станом',
                      '• Немає перевірки введених даних',
                      '• Відсутня обробка помилок та завантаження',
                      '• Відповідність вимогам: 1/5',
                    ],
                    Colors.white,
                  );
                  final login = _loginCard(context);
                  if (c.maxWidth < 700) {
                    return Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [comparison, const SizedBox(height: 16), login],
                    );
                  }
                  return Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Expanded(flex: 5, child: comparison),
                      const SizedBox(width: 18),
                      Expanded(flex: 6, child: login),
                    ],
                  );
                },
              ),
              const SizedBox(height: 18),
              Wrap(
                spacing: 12,
                runSpacing: 12,
                children: const [
                  _TechniqueChip(
                    icon: Icons.style,
                    title: 'Few-shot',
                    text: '2 зразки віджетів задають стиль коду.',
                  ),
                  _TechniqueChip(
                    icon: Icons.account_tree,
                    title: 'Планування',
                    text: 'План файлів → реалізація → перевірка.',
                  ),
                  _TechniqueChip(
                    icon: Icons.person_outline,
                    title: 'Роль',
                    text: 'Senior Flutter + Clean Architecture.',
                  ),
                  _TechniqueChip(
                    icon: Icons.folder_open,
                    title: 'Контекст',
                    text: 'pubspec, модель та ApiService.',
                  ),
                ],
              ),
              const SizedBox(height: 16),
              SizedBox(
                width: 320,
                child: CustomDropdown<String>(
                  value: _selectedTechnique,
                  label: 'Переглянути техніку',
                  items: const [
                    DropdownMenuItem(
                      value: 'Few-shot',
                      child: Text('Few-shot'),
                    ),
                    DropdownMenuItem(
                      value: 'Планування',
                      child: Text('Планування'),
                    ),
                    DropdownMenuItem(
                      value: 'Роль',
                      child: Text('Рольовий промпт'),
                    ),
                    DropdownMenuItem(
                      value: 'Контекст',
                      child: Text('Контекст файлів'),
                    ),
                  ],
                  onChanged: (value) {
                    if (value != null) {
                      setState(() => _selectedTechnique = value);
                    }
                  },
                ),
              ),
              const SizedBox(height: 8),
              Text('Обрано: $_selectedTechnique'),
            ],
          ),
        ),
      ),
    ),
  );

  Widget _card(
    String title,
    String subtitle,
    List<String> lines,
    Color color,
  ) => Card(
    color: color,
    child: Padding(
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            title,
            style: const TextStyle(fontSize: 19, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 8),
          Text(subtitle, style: const TextStyle(color: Colors.black54)),
          const Divider(height: 28),
          ...lines.map(
            (x) => Padding(
              padding: const EdgeInsets.only(bottom: 9),
              child: Text(x),
            ),
          ),
        ],
      ),
    ),
  );

  Widget _loginCard(BuildContext context) => Card(
    child: Padding(
      padding: const EdgeInsets.all(20),
      child: Form(
        key: _formKey,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                const Expanded(
                  child: Text(
                    'LoginScreen',
                    style: TextStyle(fontSize: 19, fontWeight: FontWeight.bold),
                  ),
                ),
                Chip(label: const Text('Riverpod · M3')),
              ],
            ),
            const Text(
              'Хороший промпт задає роль, контекст, вимоги та формат.',
            ),
            const SizedBox(height: 18),
            TextFormField(
              controller: _email,
              keyboardType: TextInputType.emailAddress,
              decoration: const InputDecoration(
                labelText: 'Email',
                prefixIcon: Icon(Icons.mail_outline),
                border: OutlineInputBorder(),
              ),
              validator: (v) =>
                  v != null && RegExp(r'^[^@\s]+@[^@\s]+\.[^@\s]+$').hasMatch(v)
                  ? null
                  : 'Введіть коректну email-адресу',
            ),
            const SizedBox(height: 12),
            TextFormField(
              controller: _password,
              obscureText: _obscure,
              decoration: InputDecoration(
                labelText: 'Пароль',
                prefixIcon: const Icon(Icons.lock_outline),
                border: const OutlineInputBorder(),
                suffixIcon: IconButton(
                  onPressed: () => setState(() => _obscure = !_obscure),
                  icon: Icon(
                    _obscure ? Icons.visibility : Icons.visibility_off,
                  ),
                ),
              ),
              validator: (v) =>
                  v != null && v.length >= 8 ? null : 'Щонайменше 8 символів',
            ),
            const SizedBox(height: 16),
            SizedBox(
              width: double.infinity,
              child: FilledButton.icon(
                onPressed: ref.watch(loginBusyProvider)
                    ? null
                    : () async {
                        if (!_formKey.currentState!.validate()) return;
                        ref.read(loginBusyProvider.notifier).state = true;
                        await Future<void>.delayed(
                          const Duration(milliseconds: 450),
                        );
                        if (!context.mounted) return;
                        ref.read(loginBusyProvider.notifier).state = false;
                        ScaffoldMessenger.of(context).showSnackBar(
                          const SnackBar(
                            content: Text(
                              'Демо: дані перевірено, автентифікація не підключена.',
                            ),
                          ),
                        );
                      },
                icon: ref.watch(loginBusyProvider)
                    ? const SizedBox(
                        width: 18,
                        height: 18,
                        child: CircularProgressIndicator(strokeWidth: 2),
                      )
                    : const Icon(Icons.login),
                label: Text(
                  ref.watch(loginBusyProvider) ? 'Перевірка…' : 'Увійти',
                ),
              ),
            ),
            const SizedBox(height: 12),
            const Text(
              'Результат: валідація, приховування пароля, повідомлення про стан.',
              style: TextStyle(color: Colors.black54),
            ),
          ],
        ),
      ),
    ),
  );
}

class _TechniqueChip extends StatelessWidget {
  const _TechniqueChip({
    required this.icon,
    required this.title,
    required this.text,
  });
  final IconData icon;
  final String title;
  final String text;
  @override
  Widget build(BuildContext context) => SizedBox(
    width: 245,
    child: Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Icon(icon, color: Theme.of(context).colorScheme.primary),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: const TextStyle(fontWeight: FontWeight.bold),
                  ),
                  Text(text, style: const TextStyle(fontSize: 12)),
                ],
              ),
            ),
          ],
        ),
      ),
    ),
  );
}
