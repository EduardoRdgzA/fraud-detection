"""Integration tests for the 6 API endpoints via TestClient."""


def test_health(client):
    r = client.get("/api/health")
    assert r.status_code == 200
    body = r.json()
    assert body["status"] == "ok"
    assert body["model"] == "loaded"


def test_metrics(client):
    r = client.get("/api/metrics")
    assert r.status_code == 200
    body = r.json()
    assert 0.0 <= body["auc_roc_final"] <= 1.0
    assert 0.0 <= body["auc_pr_final"] <= 1.0
    assert body["class_ratio"] == 90
    assert "n_estimators" in body["best_params"]


def test_shap(client):
    r = client.get("/api/shap")
    assert r.status_code == 200
    body = r.json()
    assert len(body["shap_values"]) > 0
    # one SHAP value per feature in every row
    assert len(body["shap_values"][0]) == len(body["feature_names"])
    assert isinstance(body["base_value"], float)


def test_predictions(client):
    r = client.get("/api/predictions")
    assert r.status_code == 200
    rows = r.json()["rows"]
    assert len(rows) > 0
    assert set(rows[0].keys()) == {"y_true", "y_prob"}
    assert rows[0]["y_true"] in (0, 1)
    assert 0.0 <= rows[0]["y_prob"] <= 1.0


def test_examples(client):
    r = client.get("/api/examples")
    assert r.status_code == 200
    cases = r.json()["cases"]
    assert len(cases) == 3
    for case in cases:
        assert 0.0 <= case["probability"] <= 1.0
        assert case["verdict"] in ("fraude", "legítimo")
        assert len(case["top_reasons"]) == 3


def test_predict_happy_path(client, example_features):
    r = client.post("/api/predict", json={"features": example_features})
    assert r.status_code == 200
    body = r.json()
    assert 0.0 <= body["probability"] <= 1.0
    assert body["label"] in (0, 1)
    # label must be consistent with probability vs threshold
    assert body["label"] == int(body["probability"] >= body["threshold"])


def test_predict_missing_features_returns_422(client):
    r = client.post("/api/predict", json={"features": {"income": 0.5}})
    assert r.status_code == 422


def test_predict_wrong_payload_type_returns_422(client):
    # A bare list (the old broken contract) is no longer accepted.
    r = client.post("/api/predict", json={"features": [0.1, 0.2, 0.3]})
    assert r.status_code == 422
