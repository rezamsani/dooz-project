typedef LanInvite = ({String address, int port, String code});

class LanNetworkState {
  const LanNetworkState({
    required this.ready,
    this.address,
    this.hotspot = false,
    this.vpnActive = false,
  });

  final bool ready;
  final String? address;
  final bool hotspot;
  final bool vpnActive;
}

abstract interface class LanTransport {
  bool get supported;
  Future<LanNetworkState> checkStatus();
  Future<({String address, int port})> host({
    required void Function(String message) onPacket,
    required void Function() onDisconnected,
  });
  Future<void> join({
    required String address,
    required int port,
    required void Function(String message) onPacket,
    required void Function() onDisconnected,
  });
  Future<void> send(String message);
  Future<void> stop();
}
