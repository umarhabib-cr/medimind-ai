from app.main import cosine_similarity, split_into_chunks


def test_document_chunking_keeps_text_and_splits_long_content():
    source = "health information " * 180
    chunks = split_into_chunks(source, size=300, overlap=40)
    assert len(chunks) > 1
    assert all(chunks)
    assert "health information" in " ".join(chunks)


def test_cosine_similarity_for_identical_vectors():
    vector = [0.1, 0.2, 0.3]
    assert abs(cosine_similarity(vector, vector) - 1.0) < 1e-9


def test_cosine_similarity_for_orthogonal_vectors():
    assert cosine_similarity([1.0, 0.0], [0.0, 1.0]) == 0.0
