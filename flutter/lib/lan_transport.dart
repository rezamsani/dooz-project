import 'lan_transport_base.dart';
import 'lan_transport_stub.dart'
    if (dart.library.io) 'lan_transport_io.dart' as impl;

export 'lan_transport_base.dart';

LanTransport createLanTransport() => impl.createPlatformLanTransport();

LanInvite? parseLanInvite(String value) {
  final buffer = StringBuffer();
  for (final code in value.trim().codeUnits) {
    if (code >= 0x06F0 && code <= 0x06F9) {
      buffer.write(code - 0x06F0);
    } else if (code >= 0x0660 && code <= 0x0669) {
      buffer.write(code - 0x0660);
    } else {
      buffer.writeCharCode(code);
    }
  }
  final match = RegExp(
    r'^((?:[0-9]{1,3}\.){3}[0-9]{1,3}):([0-9]{1,5})\/([A-HJ-NP-Z2-9]{5})$',
    caseSensitive: false,
  ).firstMatch(buffer.toString());
  if (match == null) return null;

  final parts = match.group(1)!.split('.').map(int.parse).toList();
  final port = int.parse(match.group(2)!);
  if (port < 1 || port > 65535 || parts.any((p) => p > 255)) return null;
  final a = parts[0], b = parts[1];
  final isPrivate = a == 10 || (a == 172 && b >= 16 && b <= 31) || (a == 192 && b == 168);
  if (!isPrivate) return null;

  return (
    address: parts.join('.'),
    port: port,
    code: match.group(3)!.toUpperCase(),
  );
}
