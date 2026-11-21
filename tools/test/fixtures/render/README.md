# 렌더러 테스트 픽스처 (Phase 3 D22)

- `hosts/testhost/`: 서브에이전트 도구가 있는 가상의 호스트(L2). 도구 이름은 `spawn_test`.
- `hosts/testproc/`: 같은 CLI의 자식 프로세스로 역할을 띄우는 가상의 호스트(L2, `childModelOptions: true`). 명령은 `testcli`.
- `blocks/`: 레벨별 스냅샷용 ns-invoke 블록 5종과 오류 사례.

스냅샷은 `tools/test/render/__snapshots__/`에 있다. 갱신: `NS_UPDATE_SNAPSHOTS=1 npm test`.
