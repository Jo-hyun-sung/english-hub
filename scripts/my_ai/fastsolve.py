"""torch.linalg.solve_triangular(아래 삼각, 대각선 1)를 행렬곱만으로 푼다.
윈도우용 ROCm PyTorch 2.9.1은 작은 행렬 묶음을 하나씩 풀어서 Qwen3.5 학습 시간의 98%를 여기에 쓴다.
[[A,0],[C,B]]의 역행렬은 [[A⁻¹,0],[-B⁻¹CA⁻¹,B⁻¹]] 이므로 1×1부터 두 배씩 키워 역행렬을 만든다."""
import torch
_slow = torch.linalg.solve_triangular

def inverse(L):
    n = L.shape[-1]; inv = torch.ones(*L.shape[:-2], n, 1, 1, dtype=L.dtype, device=L.device); s = 1
    while s < n:
        k = n // (2 * s)
        C = L.reshape(*L.shape[:-2], k, 2 * s, k, 2 * s).diagonal(dim1=-4, dim2=-2).movedim(-1, -3)[..., s:, :s]
        A, B = inv[..., 0::2, :, :], inv[..., 1::2, :, :]
        inv = torch.cat([torch.cat([A, torch.zeros_like(A)], -1), torch.cat([-(B @ C @ A), B], -1)], -2); s *= 2
    return inv.squeeze(-3)

def solve_triangular(A, B, *, upper, left=True, unitriangular=False, out=None):
    n = A.shape[-1]
    if upper or not left or not unitriangular or out is not None or n & (n - 1): return _slow(A, B, upper=upper, left=left, unitriangular=unitriangular, out=out)
    return inverse(A) @ B

def install(): torch.linalg.solve_triangular = solve_triangular
