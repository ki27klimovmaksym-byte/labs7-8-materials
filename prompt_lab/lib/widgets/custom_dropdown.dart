import 'package:flutter/material.dart';

/// Reusable selection field following the project's const, named-parameter
/// widget style demonstrated by PromptTechniqueChip and PromptExampleCard.
class CustomDropdown<T> extends StatelessWidget {
  const CustomDropdown({
    required this.value,
    required this.items,
    required this.label,
    required this.onChanged,
    super.key,
  });

  final T value;
  final List<DropdownMenuItem<T>> items;
  final String label;
  final ValueChanged<T?> onChanged;

  @override
  Widget build(BuildContext context) => DropdownButtonFormField<T>(
    initialValue: value,
    decoration: InputDecoration(
      labelText: label,
      border: const OutlineInputBorder(),
    ),
    items: items,
    onChanged: onChanged,
  );
}
