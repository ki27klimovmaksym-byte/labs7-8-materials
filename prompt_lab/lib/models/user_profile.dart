class UserProfile {
  const UserProfile({
    required this.id,
    required this.name,
    required this.email,
    required this.company,
  });

  final int id;
  final String name;
  final String email;
  final String company;

  factory UserProfile.fromJson(Map<String, dynamic> json) => UserProfile(
    id: json['id'] as int,
    name: json['name'] as String? ?? '',
    email: json['email'] as String? ?? '',
    company:
        (json['company'] as Map<String, dynamic>?)?['name'] as String? ?? '',
  );
}
