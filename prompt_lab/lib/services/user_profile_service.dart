import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:http/http.dart' as http;

import '../models/user_profile.dart';

class UserProfileService {
  UserProfileService({http.Client? client}) : _client = client ?? http.Client();

  final http.Client _client;

  Future<UserProfile> fetchUserProfile(int userId) async {
    final uri = Uri.https('jsonplaceholder.typicode.com', '/users/$userId');
    try {
      final response = await _client
          .get(uri)
          .timeout(const Duration(seconds: 10));
      if (response.statusCode != 200) {
        throw HttpException('Сервер повернув статус ${response.statusCode}.');
      }
      final json =
          jsonDecode(utf8.decode(response.bodyBytes)) as Map<String, dynamic>;
      return UserProfile.fromJson(json);
    } on SocketException {
      throw const ProfileServiceException('Немає з’єднання з мережею.');
    } on http.ClientException {
      throw const ProfileServiceException('Не вдалося з’єднатися із сервером.');
    } on TimeoutException {
      throw const ProfileServiceException('Час очікування запиту минув.');
    } on FormatException {
      throw const ProfileServiceException(
        'Сервер повернув дані невідомого формату.',
      );
    }
  }

  void dispose() => _client.close();
}

class ProfileServiceException implements Exception {
  const ProfileServiceException(this.message);
  final String message;
  @override
  String toString() => message;
}
