---
title: Android's network stack adds post-quantum TLS key exchange and ML-DSA trust anchors
description: Android is moving its TLS stack to hybrid post-quantum key exchange and plans to drop trust in P-256 public CA roots, with ML-DSA trust anchors due in early 2027.
date: 2027-01-02
category: Tech News
readingTime: 5
keywords: Android post-quantum TLS, X25519MLKEM768, ML-DSA trust anchors, Android network security, Conscrypt TLS, P-256 certificate deprecation, certificate pinning Android, HttpEngine
---

Google's Android team says it is changing the platform's network stack so that TLS connections resist attacks from future quantum computers. The first step is a hybrid key exchange on Android 12 and newer, and the rollout runs through January 2027. Developers who pin certificates or use custom TLS setups need to act before March 2027, because the platform also plans to stop trusting some ECDSA P-256 certificate authority chains.

## What changed

The post lists three planned changes. The first is making X25519MLKEM768 the preferred TLS 1.3 key exchange on supported devices. The classical fallback order will also move P-384 ahead of X25519 and P-256. The second is removing trust in public CA root and intermediate certificates that use ECDSA P-256. Leaf certificates with that key type will still be accepted. The third is support for private ML-DSA trust anchors in early 2027, followed later in the year by a post-quantum trust store based on Merkle Tree Certificates.

The stated reason is twofold. Traffic recorded today could be decrypted later, which the post calls "store now, decrypt later". Classical server signatures could also eventually be forged. The hybrid key exchange addresses the first risk. ML-DSA support prepares the platform for quantum-resistant authentication.

## Availability and rollout

On supported Android 12 and newer devices, the changes apply without any user setting. The post says the safeguards roll out automatically and only help apps that use the default network stack, and only as far as servers support the new algorithms.

The rollout differs by API surface. According to the post, WebView, HttpEngine, Cronet, and Chrome already adopted ML-KEM in 2024 and 2025 as their preferred key exchange. The P-384 reordering is still in an early stage there. For Conscrypt-based clients, such as HttpsURLConnection and OkHttp with its default TLS configuration, the ML-KEM support and P-384 ordering are targeted for January 2027 through Google Play system updates. The post says the default Conscrypt order will change from X25519, P-256, P-384 to X25519MLKEM768, P-384, X25519, P-256 in that month.

Today is 2 January 2027, and the post does not say which devices have received these updates so far. Treat the January date as a target until you can confirm it on your test devices.

The P-256 trust removal comes shortly after Chrome's transition, which the post puts in March 2027. The ML-DSA trust anchor support is described as targeted for early 2027, so its exact date is not yet fixed.

## What developers need to check

The post lists several server-side and client-side tasks. The server items matter most, because the client can only negotiate what the server supports.

- **Certificate chains.** Make sure your server chains do not depend on ECDSA P-256 public CA roots or intermediates. The post recommends P-384 ECDSA or RSA chains. If you choose P-384 and still need to support Android 7.0 devices, serve an RSA chain as well.
- **Key exchange on the server.** Deploy X25519MLKEM768 on the server side, including on CDNs, load balancers, and TLS-terminating proxies. The post notes that both client and server support are needed.
- **TLS handling.** Confirm that TLS 1.3 endpoints handle ClientHello messages split across several TCP segments, and larger QUIC Initial packets. Also check that bot protection and DoS protection layers in front of your servers tolerate changes to key exchange groups and signature algorithms.
- **Pins.** Remove or update hardcoded pins that cover P-256 chains before March 2027. The post names `<pin-set>`, OkHttp's CertificatePinner, Cronet public key pins, and HttpEngine public key pins. It also warns against static pins that block CA rotation or future Merkle Tree Certificates.
- **Dependencies.** Keep embedded OkHttp, Cronet, and Conscrypt libraries current, or move to platform-managed versions. The post flags OkHttp versions older than 3.12 and any dependency still limited to TLS 1.2. On Android 7 through 11, and on devices missing the relevant Play system updates, the post suggests calling Google Play services' ProviderInstaller.
- **Custom TLS stacks.** Apps that bundle BoringSSL or OpenSSL, or that use raw TLS sockets, do not get platform updates. Test and update those separately.

## What it means for developers

The most useful change for most app teams is the advice to use the platform's default TLS configuration. The post says apps that use HttpEngine or default-configured clients such as OkHttp pick up the new key exchange and WebPKI updates without code changes. Apps that override `SSLSocketFactory` or `X509TrustManager`, or that customize key exchange or signature algorithms, opt out of those updates. Each such override now carries a maintenance cost on top of its existing risks.

The trade-off is mostly operational. Certificate pinning is the area most likely to break. A pin on a P-256 chain that works today could stop validating after the trust change, and a pin that does not allow CA rotation will block the move to Merkle Tree Certificates later. Teams that pin should plan to pin a key they control, or drop pinning in favour of the platform trust store where their threat model allows it.

Backend and infrastructure teams should care the most, since the client-side gains depend on server support. If your TLS is terminated at a CDN or a managed load balancer, check with your provider about X25519MLKEM768 and P-384 support, and ask how they handle the ClientHello sizes that the post mentions.

Next steps for a typical Android team:

1. Inventory every TLS client in the app, including third-party SDKs and any bundled native libraries.
2. Enroll a test device in the Google system services public beta, as the post recommends, and run your network tests on it during January.
3. Scan your certificate chains and pin sets for ECDSA P-256 roots and intermediates, and plan the migration to P-384 or RSA before March 2027.
4. Confirm your server and proxy stack accepts X25519MLKEM768 and handles large ClientHello messages.

The post says more details and developer testing guidance will follow in later updates. Until then, the concrete dates in the post are the ones worth planning around.

## Sources

- [Securing Android's network connections for the quantum era](https://developer.android.com/blog/posts/securing-androids-network-connections-for-the-quantum-era) (Android Developers Blog)
- [Android Developers Blog](https://developer.android.com/blog) (Android Developers)
