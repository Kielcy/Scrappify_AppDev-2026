package com.scrappify.service;

import com.scrappify.dto.ExpenseRequest;
import com.scrappify.entity.Expense;
import com.scrappify.repository.ExpenseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ExpenseService {

    private final ExpenseRepository expenseRepository;

    public List<Expense> getAll() {
        return expenseRepository.findAllByOrderByExpenseDateDesc();
    }

    public Expense getById(Long id) {
        return expenseRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Expense not found: " + id));
    }

    public Expense create(ExpenseRequest req) {
        Expense e = Expense.builder()
                .category(req.getCategory())
                .description(req.getDescription())
                .amount(req.getAmount())
                .expenseDate(req.getExpenseDate())
                .build();
        return expenseRepository.save(e);
    }

    public Expense update(Long id, ExpenseRequest req) {
        Expense e = getById(id);
        e.setCategory(req.getCategory());
        e.setDescription(req.getDescription());
        e.setAmount(req.getAmount());
        e.setExpenseDate(req.getExpenseDate());
        return expenseRepository.save(e);
    }

    public void delete(Long id) {
        expenseRepository.deleteById(id);
    }
}
